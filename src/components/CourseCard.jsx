import { Button } from '@/components/ui/button'
import { Card, CardContent, CardTitle } from '@/components/ui/card'
import { courseStatus, read } from '@/lib/course'
export default function CourseCard({ note, onSave }) {
  const c = read(note), s = courseStatus(c)
  const miss = (d) => onSave({ ...note, content: JSON.stringify({ ...c, missed: Math.max(0, Math.min(c.total, c.missed + d)) }) })
  return <Card className={`course r${s.rank}`}><CardContent className="grid gap-2">
    <div className="flex justify-between gap-2"><CardTitle>{note.title}</CardTitle><b className="stamp">{s.priority}</b></div>
    <p className="text-2xl font-bold">{s.attendance}</p><p className="text-sm text-muted-foreground">Missed {c.missed} of {c.total}. {s.final}</p>
    <div className="flex gap-2"><Button size="sm" onClick={() => miss(1)}>I missed this</Button><Button size="sm" variant="outline" disabled={!c.missed} onClick={() => miss(-1)}>Undo</Button></div>
  </CardContent></Card>
}
