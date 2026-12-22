import { collection, deleteDoc, deleteField, doc, onSnapshot, setDoc, updateDoc, writeBatch, type DocumentData } from 'firebase/firestore'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { followHandle, unfollowHandle } from './lib/community'
import { db } from './lib/firebase'
import type { LegacyData } from './lib/localImport'
import { loadPhotos, savePhotos, type PhotoMap } from './lib/photos'
import { StoreContext, type Store } from './storeContext'
import { emptyProfile, type Profile, type Watch, type WishItem } from './types'

type CloudWatch = Omit<Watch, 'photo'>

const LOAD_ERR = 'تعذّر تحميل بياناتك من الحساب. تأكد من الإنترنت وجرّب تحدّث الصفحة.'
const SAVE_ERR = 'تعذّر حفظ آخر تغيير بالحساب. تأكد من الإنترنت وجرّب مرة ثانية.'

/** نشيل الصورة والمعرّف قبل الحفظ بـ Firestore: الصور ما بتنرفع */
function toDoc(w: Watch): DocumentData {
  const { photo: _photo, id: _id, ...rest } = w
  void _photo
  void _id
  return rest
}

function fromDoc(id: string, d: DocumentData): CloudWatch {
  return { ...(d as CloudWatch), id, worn: d.worn ?? [], services: d.services ?? [], box: d.box ?? { box: 0, card: 0, inv: 0 } }
}

/**
 * بيانات المستخدم بـ Firestore تحت users/{uid}/...:
 *   watches/{id}  wishlist/{id}  profile/main
 * الصور تبقى على الجهاز فقط (localStorage).
 */
export function StoreProvider({ uid, displayName, children }: { uid: string; displayName: string; children: ReactNode }) {
  const [cloudWatches, setCloudWatches] = useState<CloudWatch[]>([])
  const [wishlist, setWishlist] = useState<WishItem[]>([])
  const [profile, setProfile] = useState<Profile>(() => emptyProfile(displayName))
  const [loaded, setLoaded] = useState({ w: false, l: false, p: false })
  const [photos, setPhotos] = useState<PhotoMap>(() => loadPhotos(uid))
  const [syncError, setSyncError] = useState('')
  const [following, setFollowing] = useState<string[]>([])

  useEffect(() => {
    if (!db) return
    const base = ['users', uid] as const
    const fail = () => setSyncError(LOAD_ERR)
    const un1 = onSnapshot(
      collection(db, ...base, 'watches'),
      (snap) => {
        setCloudWatches(snap.docs.map((d) => fromDoc(d.id, d.data())))
        setLoaded((s) => ({ ...s, w: true }))
      },
      fail,
    )
    const un2 = onSnapshot(
      collection(db, ...base, 'wishlist'),
      (snap) => {
        setWishlist(snap.docs.map((d) => ({ ...(d.data() as WishItem), id: d.id })))
        setLoaded((s) => ({ ...s, l: true }))
      },
      fail,
    )
    const profileRef = doc(db, ...base, 'profile', 'main')
    const un3 = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) setProfile({ ...emptyProfile(), ...(snap.data() as Partial<Profile>) })
        else void setDoc(profileRef, emptyProfile(displayName)).catch(() => setSyncError(SAVE_ERR)) // أول دخول: ننشئ الملف
        setLoaded((s) => ({ ...s, p: true }))
      },
      fail,
    )
    // المتابعات: users/{uid}/following/{handle}
    const un4 = onSnapshot(
      collection(db, ...base, 'following'),
      (snap) => setFollowing(snap.docs.map((x) => x.id)),
      () => {},
    )
    return () => {
      un1()
      un2()
      un3()
      un4()
    }
  }, [uid, displayName])

  const watches = useMemo<Watch[]>(
    () =>
      [...cloudWatches]
        .sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0) || a.id.localeCompare(b.id))
        .map((w) => ({ ...w, photo: photos[w.id] })),
    [cloudWatches, photos],
  )

  const setPhoto = useCallback(
    (id: string, url: string | undefined) =>
      setPhotos((m) => {
        const next = { ...m }
        if (url) next[id] = url
        else delete next[id]
        savePhotos(uid, next)
        return next
      }),
    [uid],
  )

  const value = useMemo<Store>(() => {
    const saving = (p: Promise<unknown>) => void p.catch(() => setSyncError(SAVE_ERR))
    const d = (...path: string[]) => doc(db!, 'users', uid, ...path)
    return {
      uid,
      guest: false,
      watches,
      wishlist,
      profile,
      ready: loaded.w && loaded.l && loaded.p,
      syncError,
      clearSyncError: () => setSyncError(''),
      notifyError: (msg) => setSyncError(msg),
      following,
      follow: (h) => saving(followHandle(uid, h)),
      unfollow: (h) => saving(unfollowHandle(uid, h)),
      addWatch: (w) => {
        if (w.photo) setPhoto(w.id, w.photo)
        saving(setDoc(d('watches', w.id), { ...toDoc(w), createdAt: w.createdAt ?? Date.now() }))
      },
      updateWatch: (id, patch) => {
        const { photo, ...rest } = patch
        if ('photo' in patch) setPhoto(id, photo)
        if (Object.keys(rest).length) {
          // قيمة undefined = احذف الحقل (updateDoc بيتجاهل undefined)
          const upd = Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, v === undefined ? deleteField() : v]))
          saving(updateDoc(d('watches', id), upd as DocumentData))
        }
      },
      removeWatch: (id) => {
        setPhoto(id, undefined)
        saving(deleteDoc(d('watches', id)))
      },
      addWish: (x) => saving(setDoc(d('wishlist', x.id), { name: x.name, price: x.price, note: x.note })),
      removeWish: (id) => saving(deleteDoc(d('wishlist', id))),
      updateProfile: (patch) => saving(setDoc(d('profile', 'main'), patch, { merge: true })),
      importLegacy: async (data: LegacyData) => {
        // نحافظ على نفس المعرّفات: لو انعاد الاستيراد ما بتتكرر الساعات
        const batch = writeBatch(db!)
        const newPhotos: PhotoMap = {}
        const stamp = Date.now()
        data.watches.forEach((w, i) => {
          if (w.photo) newPhotos[w.id] = w.photo
          batch.set(d('watches', w.id), { ...toDoc(w), createdAt: w.createdAt ?? stamp + i })
        })
        data.wishlist.forEach((x) => batch.set(d('wishlist', x.id), { name: x.name, price: +x.price || 0, note: x.note ?? '' }))
        if (data.profile) batch.set(d('profile', 'main'), data.profile, { merge: true })
        await batch.commit()
        if (Object.keys(newPhotos).length) {
          setPhotos((m) => {
            const next = { ...m, ...newPhotos }
            savePhotos(uid, next)
            return next
          })
        }
      },
    }
  }, [uid, watches, wishlist, profile, loaded, syncError, following, setPhoto])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}
