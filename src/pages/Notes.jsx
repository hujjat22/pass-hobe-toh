import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import NoteForm from '@/components/NoteForm'
import { PageHeading } from '@/components/Layout'
import { courseStatus, read } from '@/lib/course'

const tabs = [
  ['all', 'Everything'],
  ['courses', 'Courses'],
  ['notes', 'Notes'],
  ['urgent', 'Urgent'],
]

const colors = ['#c11f35', '#e0475b', '#e59a00', '#17804a']

const rankOf = (data) =>
  data.type === 'course'
    ? courseStatus(data).rank
    : { High: 1, Medium: 2, Low: 3 }[data.priority]

const matches = {
  all: () => true,
  courses: (data) => data.type === 'course',
  notes: (data) => data.type === 'note',
  urgent: (data) => rankOf(data) < 2,
}

function formatDate(value) {
  const date =
    typeof value?.toDate === 'function'
      ? value.toDate()
      : value instanceof Date
        ? value
        : new Date(value)

  return Number.isNaN(date.getTime())
    ? 'date unavailable'
    : date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
      })
}

function NoteItem({ note, onEdit, onRemove }) {
  const data = read(note)
  const photos = data.photos || (data.photo ? [data.photo] : [])
  const [confirm, setConfirm] = useState(false)
  const [big, setBig] = useState(null)
  const color = colors[rankOf(data)] || colors[2]

  return (
    <Card
      className="min-w-0 gap-0 overflow-hidden py-0"
      style={{ borderTop: `8px solid ${color}` }}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 p-5 pb-3">
        <div className="min-w-0 flex-1">
          <CardTitle className="text-2xl [overflow-wrap:anywhere]">
            {note.title}
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            {data.type === 'course' ? 'Course' : 'Note'}, added{' '}
            {formatDate(note.createdAt)}
          </p>
        </div>

        <span
          className="rounded-full px-3 py-1 text-sm font-bold text-white"
          style={{ background: color }}
        >
          {data.type === 'course'
            ? courseStatus(data).priority
            : `${data.priority} urgency`}
        </span>
      </div>

      <div className="grid gap-3 px-5 pb-4">
        {data.type === 'course' && (
          <p className="font-bold">
            {courseStatus(data).attendance}. {courseStatus(data).final}.
          </p>
        )}

        {data.text && (
          <p className="ruled whitespace-pre-wrap text-lg [overflow-wrap:anywhere]">
            {data.text}
          </p>
        )}

        {photos.length > 0 && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {photos.map((src, index) => (
              <button
                key={index}
                type="button"
                className={big === index ? 'col-span-full' : ''}
                onClick={() => setBig(big === index ? null : index)}
                aria-label={`${big === index ? 'Shrink' : 'Enlarge'} photo ${index + 1}`}
              >
                <img
                  src={src}
                  alt={`Photo ${index + 1} for ${note.title}`}
                  className={`w-full rounded-xl border border-border ${
                    big === index ? '' : 'h-36 object-cover'
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 border-t border-border bg-muted px-5 py-3">
        <Button size="sm" variant="outline" onClick={onEdit}>
          Edit
        </Button>
        <Button
          size="sm"
          variant={confirm ? 'destructive' : 'ghost'}
          onClick={() =>
            confirm ? onRemove(note.id) : setConfirm(true)
          }
        >
          {confirm ? 'Confirm delete' : 'Delete'}
        </Button>
      </div>
    </Card>
  )
}

export default function Notes({
  notes,
  onSave,
  onRemove,
  loading = false,
}) {
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')
  const [params, setParams] = useSearchParams()

  const selectedTab = matches[params.get('show')] ? params.get('show') : 'all'

  const list = notes
    .filter((note) => matches[selectedTab](read(note)))
    .sort((a, b) => rankOf(read(a)) - rankOf(read(b)))

  async function saveNote(note) {
    const saved = await onSave(note)

    if (saved) {
      setEditing(null)
      setMessage('Saved.')
    }

    return saved
  }

  async function removeNote(id) {
    const removed = await onRemove(id)

    if (removed) {
      if (editing?.id === id) setEditing(null)
      setMessage('Deleted.')
    }

    return removed
  }

  return (
    <>
      <PageHeading title="My Notes">
        Your courses, notes and snapshots.
      </PageHeading>

      <NoteForm
        key={editing?.id || 'new'}
        note={editing}
        onCancel={() => setEditing(null)}
        onSave={saveNote}
      />

      {message && (
        <Alert className="mb-4">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map(([key, label]) => (
          <Button
            key={key}
            size="sm"
            variant={selectedTab === key ? 'default' : 'outline'}
            aria-pressed={selectedTab === key}
            onClick={() => setParams(key === 'all' ? {} : { show: key })}
          >
            {label}
          </Button>
        ))}
      </div>

      {loading ? (
        <p role="status">Loading your notes…</p>
      ) : (
        <>
          {!list.length && (
            <p>Nothing here yet. Add something using the form above.</p>
          )}

          <div className="grid grid-cols-1 gap-6">
            {list.map((note) => (
              <NoteItem
                key={note.id}
                note={note}
                onEdit={() => {
                  setEditing(note)
                  window.scrollTo(0, 0)
                }}
                onRemove={removeNote}
              />
            ))}
          </div>
        </>
      )}
    </>
  )
}