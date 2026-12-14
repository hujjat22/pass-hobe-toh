import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/lib/AuthContext'

const style = ({ isActive }) =>
  `rounded-md px-3 py-2 ${
    isActive
      ? 'bg-[#ffd84d] text-[#141b3d] font-bold'
      : 'hover:bg-white/10'
  }`

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [signOutError, setSignOutError] = useState('')

  async function handleSignOut() {
    setSignOutError('')

    try {
      await logout()
      navigate('/', { replace: true })
    } catch {
      setSignOutError('Could not sign out. Please try again.')
    }
  }

  return (
    <>
      <header className="sticky top-0 z-10 bg-[#141b5c] text-white shadow-lg">
        <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-1 p-3 text-sm">
          <Link
            to="/"
            className="mr-auto flex items-center gap-2 text-xl font-bold"
          >
            <img src="/logo.svg" alt="" className="h-9 w-9" />
            <span>
              PassHobe<span className="text-[#ff6b7d]">Toh?</span>
            </span>
          </Link>

          <NavLink to="/dashboard" className={style}>
            Dashboard
          </NavLink>

          <NavLink to="/notes" className={style}>
            My Notes
          </NavLink>

          {user ? (
            <>
              <span
                className="max-w-40 truncate px-2 text-xs sm:max-w-56"
                title={user.email}
              >
                {user.email}
              </span>
              <button
                type="button"
                className="rounded-md px-3 py-2 hover:bg-white/10"
                onClick={handleSignOut}
              >
                Sign out
              </button>
            </>
          ) : (
            <NavLink to="/login" className={style}>
              Sign in
            </NavLink>
          )}
        </nav>
      </header>

      {signOutError && (
        <p role="alert" className="bg-red-100 px-4 py-2 text-center text-red-800">
          {signOutError}
        </p>
      )}

      <main className="mx-auto min-h-[75vh] max-w-5xl p-4 py-8">
        {children}
      </main>

      <footer className="border-t-2 border-primary bg-white p-4 text-center text-sm">
        © 2026 Hujjat Bin Maswood
      </footer>
    </>
  )
}

export const PageHeading = ({ title, children }) => (
  <div className="mb-6">
    <h1>{title}</h1>
    <p className="mt-1 text-muted-foreground">{children}</p>
  </div>
)