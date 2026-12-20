import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'
import { connectFirestoreEmulator, initializeFirestore } from 'firebase/firestore'

// إعدادات Firebase تأتي من ملف .env (متغيرات VITE_FIREBASE_...). لا نفعّل Analytics.
const env = import.meta.env
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: env.VITE_FIREBASE_APP_ID as string | undefined,
}

/** false إذا ملف .env ناقص: نعرض رسالة واضحة بدل أن ينهار التطبيق */
export const firebaseReady = Boolean(config.apiKey && config.authDomain && config.projectId && config.appId)

const app = firebaseReady ? initializeApp(config) : null
export const auth = app ? getAuth(app) : null
// الذاكرة المؤقتة العادية (بدون تخزين على الجهاز) حتى لا تبقى بيانات مستخدم سابق على جهاز مشترك
export const db = app ? initializeFirestore(app, { ignoreUndefinedProperties: true }) : null

// للاختبار المحلي فقط بمحاكيات Firebase (VITE_USE_EMULATORS=1)
if (auth && db && import.meta.env.VITE_USE_EMULATORS === '1') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
