/** يقرأ صورة من الجهاز ويصغّرها (حتى 480px) ليبقى التخزين المحلي خفيفاً */
export function readPhoto(file: File | undefined | null): Promise<string> {
  return new Promise((resolve) => {
    if (!file) return resolve('')
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const k = Math.min(1, 480 / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * k)
        canvas.height = Math.round(img.height * k)
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.onerror = () => resolve('')
      img.src = String(reader.result)
    }
    reader.onerror = () => resolve('')
    reader.readAsDataURL(file)
  })
}
