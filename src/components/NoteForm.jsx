import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { read } from '@/lib/course'
import { shrinkPhoto } from '@/lib/photo'
import Camera from '@/components/Camera'

const fields = [
  ['total', 'Total classes', 28],
  ['missed', 'Classes missed', 0],
  ['required', 'Required attendance %', 75],
  ['earned', 'Marks earned so far', 0],
  ['finalOutOf', 'Final exam marks', 50],
  ['target', 'Target total out of 100', 80],
]

const MAX_PHOTOS = 10

export default function NoteForm({ note, onSave, onCancel }) {
  const old = note ? read(note) : {}
  const [type, setType] = useState(old.type || 'note')
  const [photos, setPhotos] = useState(
    old.photos || (old.photo ? [old.photo] : []),
  )
  const [busy, setBusy] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [camera, setCamera] = useState(false)

  async function addPhoto(file) {
    if (!file) return

    setBusy(true)
    setError('')

    try {
      const url = await shrinkPhoto(file)
      setPhotos((all) =>
        all.length < MAX_PHOTOS ? [...all, url] : all,
      )
    } catch {
      setError('That photo could not be added. Try another one.')
    } finally {
      setBusy(false)
    }
  }

  async function pickPhotos(event) {
    const files = [...event.target.files]
    event.target.value = ''

    const available = MAX_PHOTOS - photos.length
    const chosen = files.slice(0, available)

    for (const file of chosen) {
      await addPhoto(file)
    }

    if (files.length > available) {
      setError(`A note can have up to ${MAX_PHOTOS} photos.`)
    }
  }

  async function submit(event) {
    event.preventDefault()
    if (saving || busy) return

    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    const data =
      type === 'course'
        ? {
            type,
            text: values.text,
            ...Object.fromEntries(
              fields.map(([key]) => [key, Number(values[key])]),
            ),
          }
        : {
            type,
            text: values.text,
            priority: values.priority,
          }

    setSaving(true)
    setError('')

    try {
      const saved = await onSave({
        ...(note || {}),
        title: values.title.trim(),
        content: JSON.stringify({ ...data, photos }),
      })

      if (!saved) {
        setError('Save failed. Your form is still here; check the error above and try again.')
        return
      }

      setCamera(false)

      if (!note) {
        form.reset()
        setType('note')
        setPhotos([])
      }
    } catch (saveError) {
      setError(saveError.message || 'Could not save this note. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="mb-6">
      <CardContent>
        <form onSubmit={submit} className="grid gap-3">
          {!note && (
            <label>
              Type
              <select
                className="rounded-md border border-input p-2"
                value={type}
                onChange={(event) => setType(event.target.value)}
              >
                <option value="note">Note or task</option>
                <option value="course">Course</option>
              </select>
            </label>
          )}

          <label>
            {type === 'course' ? 'Course name' : 'Topic'}
            <Input
              name="title"
              required
              maxLength={200}
              pattern=".*\S.*"
              defaultValue={note?.title}
            />
          </label>

          <label>
            What to remember
            <textarea
              name="text"
              rows={8}
              className="w-full rounded-md border border-input p-2"
              defaultValue={old.text}
            />
          </label>

          {type === 'course' ? (
            <div className="grid grid-cols-2 gap-3">
              {fields.map(([key, label, defaultValue]) => (
                <label key={key} className="text-sm">
                  {label}
                  <Input
                    name={key}
                    type="number"
                    min={key === 'total' ? 1 : 0}
                    max={
                      key === 'required' || key === 'target' ? 100 : 500
                    }
                    required
                    defaultValue={old[key] ?? defaultValue}
                  />
                </label>
              ))}
            </div>
          ) : (
            <label>
              Urgency
              <select
                name="priority"
                className="rounded-md border border-input p-2"
                defaultValue={old.priority || 'Medium'}
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </label>
          )}

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={photos.length >= MAX_PHOTOS || busy || saving}
              onClick={() => setCamera(true)}
            >
              Take photo
            </Button>

            <label className="cursor-pointer rounded-md border-2 border-primary px-4 py-2 text-sm font-bold focus-within:outline-2">
              Choose photo
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={photos.length >= MAX_PHOTOS || busy || saving}
                className="sr-only"
                onChange={pickPhotos}
              />
            </label>
          </div>

          {camera && photos.length < MAX_PHOTOS && (
            <Camera
              onPhoto={addPhoto}
              onClose={() => setCamera(false)}
            />
          )}

          {busy && <p role="status">Adding photo…</p>}
          {saving && <p role="status">Saving note…</p>}
          {error && <p role="alert" className="text-destructive">{error}</p>}

          <p className="text-sm text-muted-foreground">
            {photos.length} of {MAX_PHOTOS} photos
          </p>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {photos.map((src, index) => (
              <div key={index}>
                <img
                  src={src}
                  alt={`Attached photo ${index + 1}`}
                  className="h-32 w-full rounded-md object-cover"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={saving}
                  onClick={() =>
                    setPhotos((all) =>
                      all.filter((_, photoIndex) => photoIndex !== index),
                    )
                  }
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <Button disabled={busy || saving}>
              {saving ? 'Saving…' : note ? 'Save changes' : 'Add'}
            </Button>

            {note && (
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={onCancel}
              >
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}