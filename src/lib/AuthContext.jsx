import { createContext, useContext, useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth'
import { auth } from '@/lib/firebase'

const AuthContext = createContext(null)

export function isInstitutionalEmail(email = '') {
  return /^[^@\s]+@([a-z0-9-]+\.)*ac\.bd$/i.test(email.trim())
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setUser(null)
        setAuthLoading(false)
        return
      }

      try {
        await currentUser.reload()
        const refreshedUser = auth.currentUser

        if (
          refreshedUser?.emailVerified &&
          isInstitutionalEmail(refreshedUser.email)
        ) {
          setUser(refreshedUser)
        } else {
          setUser(null)
        }
      } catch {
        setUser(null)
      } finally {
        setAuthLoading(false)
      }
    })

    return unsubscribe
  }, [])

  async function register(email, password) {
    const cleanEmail = email.trim().toLowerCase()

    if (!isInstitutionalEmail(cleanEmail)) {
      throw new Error('Use your institutional email ending in ac.bd.')
    }

    const result = await createUserWithEmailAndPassword(
      auth,
      cleanEmail,
      password,
    )

    try {
      await sendEmailVerification(result.user)
    } finally {
      await signOut(auth)
    }
  }

  async function login(email, password) {
    const cleanEmail = email.trim().toLowerCase()

    if (!isInstitutionalEmail(cleanEmail)) {
      throw new Error('Use your institutional email ending in ac.bd.')
    }

    const result = await signInWithEmailAndPassword(
      auth,
      cleanEmail,
      password,
    )

    await result.user.reload()

    if (!result.user.emailVerified) {
      await signOut(auth)
      throw new Error(
        'Verify your email before signing in. Check your inbox for the Firebase verification message.',
      )
    }

    return result.user
  }

  async function logout() {
    await signOut(auth)
  }

  return (
    <AuthContext.Provider
      value={{ user, authLoading, register, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }

  return context
}