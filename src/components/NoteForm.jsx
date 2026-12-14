import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { read } from '@/lib/course'
import { shrinkPhoto } from '@/lib/photo'
import Camera from '@/components/Camera'
const fields = [['total', 'Total classes', 28], ['missed', 'Classes missed', 0], ['required', 'Required attendance %', 75], ['earned', 'Marks earned so far', 0], ['finalOutOf', 'Final exam marks', 50], ['target', 'Target total out of 100', 80]]
const MAX = 10 // all photos must fit in one Firestore document (1 MiB)
export default function NoteForm({ note, onSave, onCancel }) {
  const old = note ? read(note) : {}
  const [type, setType] = useState(old.type || 'note')
  const [photos, setPhotos] = useState(old.photos || (old.photo ? [old.photo] : [])), [busy, setBusy] = useState(false), [error, setError] = useState('')
  const [camera, setCamera] = useState(false)
  async function add(file) {
    if (!file) return
    setBusy(true); setError('')
    try { const url = await shrinkPhoto(file); setPhotos((all) => all.length < MAX ? [...all, url] : all) } catch { setError('That photo could not be added. Try another one.') }
    setBusy(false)
  }
  async function pick(e) {
    const files = [...e.target.files]; e.target.value = ''
    for (const file of files.slice(0, MAX - photos.length)) await add(file)
  }
  function submit(e) {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.target))
    const data = type === 'course' ? { type, text: f.text, ...Object.fromEntries(fields.map(([k]) => [k, Number(f[k])])) } : { type, text: f.text, priority: f.priority }
    onSave({ ...note, title: f.title.trim(), content: JSON.stringify({ ...data, photos }) })
    setPhotos([]); setCamera(false)
    e.target.reset()
  }
  return <Card className="mb-6"><CardContent><form onSubmit={submit} className="grid gap-3">
    {!note && <label>Type <select className="border border-input rounded-md p-2" value={type} onChange={(e) => setType(e.target.value)}><option value="note">Note or task</option><option value="course">Course</option></select></label>}
    <label>{type === 'course' ? 'Course name' : 'Topic'}<Input name="title" required pattern=".*\S.*" defaultValue={note?.title} /></label>
    <label>What to remember<textarea name="text" rows={8} className="w-full rounded-md border border-input p-2" defaultValue={old.text} /></label>
    {type === 'course' ? <div className="grid grid-cols-2 gap-3">{fields.map(([k, l, d]) => <label key={k} className="text-sm">{l}<Input name={k} type="number" min={k === 'total' ? 1 : 0} max={k === 'required' || k === 'target' ? 100 : 500} required defaultValue={old[k] ?? d} /></label>)}</div>
      : <label>Urgency <select name="priority" className="border border-input rounded-md p-2" defaultValue={old.priority || 'Medium'}><option>High</option><option>Medium</option><option>Low</option></select></label>}
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" disabled={photos.length >= MAX} onClick={() => setCamera(true)}>Take photo</Button>
      <label className="cursor-pointer rounded-md border-2 border-primary px-4 py-2 text-sm font-bold focus-within:outline-2">Choose photo<input type="file" accept="image/*" multiple disabled={photos.length >= MAX} className="sr-only" onChange={pick} /></label>
    </div>
    {camera && photos.length < MAX && <Camera onPhoto={add} onClose={() => setCamera(false)} />}
    {busy && <p role="status">Adding photo...</p>}
    {error && <p role="alert" className="text-destructive">{error}</p>}
    <p className="text-sm text-muted-foreground">{photos.length} of {MAX} photos</p>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{photos.map((src, i) => <div key={i}><img src={src} alt={`Attached photo ${i + 1}`} className="h-32 w-full rounded-md object-cover" /><Button type="button" variant="ghost" size="sm" onClick={() => setPhotos((all) => all.filter((_, j) => j !== i))}>Remove</Button></div>)}</div>
    <div className="flex gap-2"><Button disabled={busy}>{note ? 'Save changes' : 'Add'}</Button>{note && <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>}</div>
  </form></CardContent></Card>
}
