// Shrinks a photo so it fits inside one Firestore document (1 MiB limit)
export async function shrinkPhoto(file) {
  const img = await createImageBitmap(file)
  for (let max = 1000; max >= 400; max -= 150) {
    const k = Math.min(1, max / Math.max(img.width, img.height))
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) })
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
    const url = canvas.toDataURL('image/jpeg', 0.6)
    if (url.length < 90000) return url
  }
  throw new Error('Photo too large')
}
