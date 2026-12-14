import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '@/lib/firebase'

const NOTES_COLLECTION = 'notes'
const MAX_NOTE_BYTES = 950_000

function checkNoteSize(title, content, userId) {
  const data = JSON.stringify({
    title,
    content,
    userId,
    createdAt: null,
  })

  const sizeInBytes = new TextEncoder().encode(data).length

  if (sizeInBytes > MAX_NOTE_BYTES) {
    throw new Error(
      'This note is too large to save. Remove a photo or shorten the text, then try again.',
    )
  }
}

function createdAtMillis(value) {
  if (typeof value?.toMillis === 'function') return value.toMillis()
  if (value instanceof Date) return value.getTime()
  if (typeof value === 'number') return value
  return 0
}

export async function listNotes(userId) {
  const notesQuery = query(
    collection(db, NOTES_COLLECTION),
    where('userId', '==', userId),
  )

  const snapshot = await getDocs(notesQuery)
  const notes = snapshot.docs.map((noteDoc) => ({
    id: noteDoc.id,
    ...noteDoc.data(),
  }))

  return notes.sort(
    (a, b) => createdAtMillis(b.createdAt) - createdAtMillis(a.createdAt),
  )
}

export async function createNote(note, userId) {
  checkNoteSize(note.title, note.content, userId)

  const noteRef = doc(collection(db, NOTES_COLLECTION))
  const data = {
    title: note.title,
    content: note.content,
    userId,
    createdAt: serverTimestamp(),
  }

  await setDoc(noteRef, data)

  return {
    id: noteRef.id,
    ...data,
    createdAt: new Date(),
  }
}

export async function updateNote(note, userId) {
  if (note.userId !== userId) {
    throw new Error('You can only edit your own notes.')
  }

  checkNoteSize(note.title, note.content, userId)

  await updateDoc(doc(db, NOTES_COLLECTION, note.id), {
    title: note.title,
    content: note.content,
  })

  return note
}

export async function deleteNote(noteId) {
  await deleteDoc(doc(db, NOTES_COLLECTION, noteId))
}