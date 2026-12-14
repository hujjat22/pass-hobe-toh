import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/lib/AuthContext'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { PageHeading } from '@/components/Layout'

const sample = [
  ['Data Structures', '1 miss left', 'r1', 'High'],
  ['Digital Logic', '3 misses left', 'r2', 'Medium'],
  ['Software Development I', '6 misses left', 'r3', 'Low'],
]

export const Home = () => (
  <div className="paper grid items-center gap-8 py-8 pr-5 pl-12 md:grid-cols-2 md:py-14">
    <div>
      <h1>Pass hobe toh?</h1>
      <p className="my-5 text-lg">
        Find out before the final does. See which class you can’t miss and what
        marks you still need.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link className={buttonVariants({ size: 'lg' })} to="/register">
          Create account
        </Link>
        <Link
          className={buttonVariants({ size: 'lg', variant: 'outline' })}
          to="/login"
        >
          Sign in
        </Link>
      </div>
    </div>

    <div className="grid gap-4" aria-label="Example course list">
      <p className="text-sm text-muted-foreground">Example</p>
      {sample.map(([name, left, r, priority]) => (
        <div
          key={name}
          className={`${r} flex justify-between gap-2 rounded-lg border-2 border-primary bg-white p-4`}
        >
          <div>
            <h2>{name}</h2>
            <p>{left}</p>
          </div>
          <b className="stamp">{priority}</b>
        </div>
      ))}
    </div>
  </div>
)

export function Auth({ register: isRegister = false }) {
  const { register, login } = useAuth()
  const navigate = useNavigate()
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setMessage(null)
    setBusy(true)

    const form = new FormData(event.currentTarget)
    const email = form.get('email')
    const password = form.get('password')

    try {
      if (isRegister) {
        await register(email, password)
        setMessage({
          text: 'Account created. Check your email and click the verification link before signing in.',
        })
      } else {
        await login(email, password)
        navigate('/dashboard', { replace: true })
      }
    } catch (error) {
      const messages = {
        'auth/email-already-in-use': 'An account already uses this email.',
        'auth/invalid-credential': 'Email or password is incorrect.',
        'auth/weak-password': 'Choose a stronger password with at least 6 characters.',
        'auth/too-many-requests': 'Too many attempts. Wait a little, then try again.',
      }

      setMessage({
        bad: true,
        text: messages[error.code] || error.message || 'Something went wrong. Please try again.',
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="mx-auto max-w-sm">
      <CardContent>
        <PageHeading title={isRegister ? 'Register' : 'Sign in'}>
          Use your university email ending in ac.bd.
        </PageHeading>

        <form onSubmit={submit} className="grid gap-3">
          <label>
            Email
            <Input name="email" type="email" autoComplete="email" required />
          </label>

          <label>
            Password
            <Input
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength={6}
              required
            />
          </label>

          {message && (
            <Alert variant={message.bad ? 'destructive' : undefined}>
              <AlertDescription>{message.text}</AlertDescription>
            </Alert>
          )}

          <Button disabled={busy}>
            {busy
              ? 'Please wait…'
              : isRegister
                ? 'Create account'
                : 'Sign in'}
          </Button>

          <Link
            className="text-sm underline"
            to={isRegister ? '/login' : '/register'}
          >
            {isRegister ? 'I already have an account' : 'Create an account'}
          </Link>
        </form>
      </CardContent>
    </Card>
  )
}

export const NotFound = () => (
  <PageHeading title="Page not found">
    <Link className="underline" to="/">
      Go to the home page
    </Link>
  </PageHeading>
)