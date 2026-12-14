import { Link } from 'react-router-dom'
import CourseCard from '@/components/CourseCard'
import { PageHeading } from '@/components/Layout'
import { courseStatus, read } from '@/lib/course'
const Summary = ({ label, value, to, color }) => <Link to={to} className="rounded-2xl p-4 text-white shadow-lg transition-transform hover:-translate-y-1" style={{ background: color }}><p className="text-4xl font-extrabold">{value}</p><p className="font-bold">{label}</p><p className="text-sm underline">View all</p></Link>
export default function Dashboard({ notes, onSave }) {
  const courses = notes.filter((n) => read(n).type === 'course').sort((a, b) => courseStatus(read(a)).rank - courseStatus(read(b)).rank)
  const plain = notes.filter((n) => read(n).type === 'note')
  return <div className="script">
    <div className="paper mb-8 py-5 pr-4 pl-12"><PageHeading title="Chill naki panic?">Let’s see how much trouble you’re in.</PageHeading></div>
    <div className="mb-8 grid grid-cols-3 gap-3"><Summary label="Courses" value={courses.length} to="/notes?show=courses" color="#1b2a8c" /><Summary label="Notes" value={plain.length} to="/notes?show=notes" color="#0f766e" /><Summary label="Urgent" value={notes.filter((n) => { const d = read(n); return d.type === 'course' ? courseStatus(d).rank < 2 : d.priority === 'High' }).length} to="/notes?show=urgent" color="#c11f35" /></div>
    <h2 className="mb-3">Attend first</h2>
    {courses.length ? <div className="grid gap-3 sm:grid-cols-2">{courses.map((n) => <CourseCard key={n.id} note={n} onSave={onSave} />)}</div> : <p>No courses yet. <Link className="underline" to="/notes">Add your first course</Link></p>}
  </div>
}
