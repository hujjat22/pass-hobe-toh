import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
export default function Camera({ onPhoto, onClose }) {
  const video = useRef(null)
  const [ready, setReady] = useState(false), [error, setError] = useState('')
  useEffect(() => {
    let stream, closed = false
    const stop = () => stream?.getTracks().forEach((t) => t.stop())
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } })
        if (closed) return stop()
        video.current.srcObject = stream
      } catch { setError('Camera not available. Allow camera access, or use Choose photo.') }
    }
    start()
    return () => { closed = true; stop() }
  }, [])
  function capture() {
    const v = video.current
    const canvas = Object.assign(document.createElement('canvas'), { width: v.videoWidth, height: v.videoHeight })
    canvas.getContext('2d').drawImage(v, 0, 0)
    canvas.toBlob((blob) => { onPhoto(blob) }, 'image/jpeg', 0.9)
  }
  return <div className="grid gap-2">
    {error ? <p role="alert" className="text-destructive">{error}</p> : <video ref={video} autoPlay playsInline muted onLoadedMetadata={() => setReady(true)} className="w-full rounded-md bg-black" />}
    <div className="flex gap-2">
      <Button type="button" disabled={!ready} onClick={capture}>Capture</Button>
      <Button type="button" variant="outline" onClick={onClose}>Close camera</Button>
    </div>
  </div>
}
