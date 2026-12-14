import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import NoteForm from '@/components/NoteForm'
import { PageHeading } from '@/components/Layout'
import { courseStatus, read } from '@/lib/course'
const tabs = [['all', 'Everything'], ['courses', 'Courses'], ['notes', 'Notes'], ['urgent', 'Urgent']]
const colors = ['#c11f35', '#e0475b', '#e59a00', '#17804a']
const rankOf = (d) => d.type === 'course' ? courseStatus(d).rank : { High: 1, Medium: 2, Low: 3 }[d.priority]
const matches = { all: () => true, courses: (d) => d.type === 'course', notes: (d) => d.type === 'note', urgent: (d) => rankOf(d) < 2 }
function NoteItem({ note, onEdit, onRemove }) {
  const d = read(note), photos = d.photos || (d.photo ? [d.photo] : [])
  const [confirm, setConfirm] = useState(false), [big, setBig] = useState(null)
  const color = colors[rankOf(d)]
  return <Card className="min-w-0 gap-0 overflow-hidden py-0" style={{ borderTop: `8px solid ${color}` }}>
    <div className="flex flex-wrap items-start justify-between gap-2 p-5 pb-3">
      <div className="min-w-0 flex-1">
        <CardTitle className="text-2xl [overflow-wrap:anywhere]">{note.title}</CardTitle>
        <p className="text-sm text-muted-foreground">{d.type === 'course' ? 'Course' : 'Note'}, added {new Date(note.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>
      </div>
      <span className="rounded-full px-3 py-1 text-sm font-bold text-white" style={{ background: color }}>{d.type === 'course' ? courseStatus(d).priority : `${d.priority} urgency`}</span>
    </div>
    <div className="grid gap-3 px-5 pb-4">
      {d.type === 'course' && <p className="font-bold">{courseStatus(d).attendance}. {courseStatus(d).final}.</p>}
      {d.text && <p className="ruled whitespace-pre-wrap text-lg [overflow-wrap:anywhere]">{d.text}</p>}
      {photos.length > 0 && <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{photos.map((src, i) => <button key={i} type="button" className={big === i ? 'col-span-full' : ''} onClick={() => setBig(big === i ? null : i)} aria-label={`${big === i ? 'Shrink' : 'Enlarge'} photo ${i + 1}`}><img src={src} alt={`Photo ${i + 1} for ${note.title}`} className={`w-full rounded-xl border border-border ${big === i ? '' : 'h-36 object-cover'}`} /></button>)}</div>}
    </div>
    <div className="flex justify-end gap-2 border-t border-border bg-muted px-5 py-3">
      <Button size="sm" variant="outline" onClick={onEdit}>Edit</Button>
      <Button size="sm" variant={confirm ? 'destructive' : 'ghost'} onClick={() => confirm ? onRemove(note.id) : setConfirm(true)}>{confirm ? 'Confirm delete' : 'Delete'}</Button>
    </div>
  </Card>
}
export default function Notes({ notes, onSave, onRemove }) {
  const [editing, setEditing] = useState(null), [msg, setMsg] = useState('')
  const [params, setParams] = useSearchParams()
  const show = matches[params.get('show')] ? params.get('show') : 'all'
  const list = notes.filter((n) => matches[show](read(n))).sort((a, b) => rankOf(read(a)) - rankOf(read(b)))
  return <>
    <PageHeading title="My Notes">Your courses, notes and snapshots.</PageHeading>
    <NoteForm key={editing?.id || 'new'} note={editing} onCancel={() => setEditing(null)} onSave={(n) => { onSave(n); setEditing(null); setMsg('Saved') }} />
    {msg && <Alert className="mb-4"><AlertDescription>{msg}</AlertDescription></Alert>}
    <div className="mb-4 flex flex-wrap gap-2">{tabs.map(([key, label]) => <Button key={key} size="sm" variant={show === key ? 'default' : 'outline'} aria-pressed={show === key} onClick={() => setParams(key === 'all' ? {} : { show: key })}>{label}</Button>)}</div>
    {!list.length && <p>Nothing here yet. Add something using the form above.</p>}
    <div className="grid grid-cols-1 gap-6">{list.map((n) => <NoteItem key={n.id} note={n} onEdit={() => { setEditing(n); scrollTo(0, 0) }} onRemove={(id) => { onRemove(id); if (editing?.id === id) setEditing(null); setMsg('Deleted') }} />)}</div>
  </>
}
