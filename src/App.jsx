import { useEffect, useState } from 'react'
import { Navigate, Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import { Home, Auth, NotFound } from '@/pages/Public'
import Dashboard from '@/pages/Dashboard'
import Notes from '@/pages/Notes'
import { useAuth } from '@/lib/AuthContext'
import {
  createNote,
  deleteNote,
  listNotes,
  updateNote,
} from '@/lib/notes'

function ProtectedRoute({ children }) {
  const { user, authLoading } = useAuth()

  if (authLoading) {
    return <p role="status">Checking your sign-in…</p>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default function App() {
  const { user, authLoading } = useAuth()
  const [notes, setNotes] = useState([])
  const [notesLoading, setNotesLoading] = useState(true)
  const [notesError, setNotesError] = useState('')

  useEffect(() => {
    if (authLoading) return

    if (!user) {
      setNotes([])
      setNotesLoading(false)
      setNotesError('')
      return
    }

    let cancelled = false
    setNotesLoading(true)
    setNotesError('')

    listNotes(user.uid)
      .then((loadedNotes) => {
        if (!cancelled) setNotes(loadedNotes)
      })
      .catch((error) => {
        if (!cancelled) {
          setNotesError(error.message || 'Could not load your notes.')
        }
      })
      .finally(() => {
        if (!cancelled) setNotesLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [user, authLoading])

  async function save(note) {
    if (!user) return false

    setNotesError('')

    try {
      if (note.id) {
        const updated = await updateNote(note, user.uid)
        setNotes((all) =>
          all.map((item) => (item.id === updated.id ? updated : item)),
        )
      } else {
        const created = await createNote(note, user.uid)
        setNotes((all) => [created, ...all])
      }

      return true
    } catch (error) {
      setNotesError(error.message || 'Could not save this note.')
      return false
    }
  }

  async function remove(id) {
    if (!user) return false

    setNotesError('')

    try {
      await deleteNote(id)
      setNotes((all) => all.filter((note) => note.id !== id))
      return true
    } catch (error) {
      setNotesError(error.message || 'Could not delete this note.')
      return false
    }
  }

  return (
    <Layout>
      {notesError && (
        <p
          role="alert"
          className="mb-4 rounded-md border border-red-300 bg-red-50 p-3 text-red-800"
        >
          {notesError}
        </p>
      )}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Auth key="in" />} />
        <Route path="/register" element={<Auth key="up" register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard notes={notes} onSave={save} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/notes"
          element={
            <ProtectedRoute>
              <Notes
                notes={notes}
                onSave={save}
                onRemove={remove}
                loading={notesLoading}
              />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  )
}