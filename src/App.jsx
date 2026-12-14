import { useEffect, useState } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import { Home, Auth, NotFound } from '@/pages/Public'
import Dashboard from '@/pages/Dashboard'
import Notes from '@/pages/Notes'
const KEY = 'cf-notes'
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }
export default function App() {
  const [notes, setNotes] = useState(load)
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(notes)) } catch { alert('Storage is full, so this change will not be saved. Delete some photos.') } }, [notes])
  const save = (n) => setNotes((all) => n.id ? all.map((x) => x.id === n.id ? n : x) : [{ ...n, id: crypto.randomUUID(), userId: 'demo', createdAt: Date.now() }, ...all])
  const remove = (id) => setNotes((all) => all.filter((x) => x.id !== id))
  return <Layout><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<Auth key="in" />} />
    <Route path="/register" element={<Auth key="up" register />} />
    <Route path="/dashboard" element={<Dashboard notes={notes} onSave={save} />} />
    <Route path="/notes" element={<Notes notes={notes} onSave={save} onRemove={remove} />} />
    <Route path="*" element={<NotFound />} />
  </Routes></Layout>
}
