import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { PageHeading } from '@/components/Layout'
const sample = [['Data Structures', '1 miss left', 'r1', 'High'], ['Digital Logic', '3 misses left', 'r2', 'Medium'], ['Software Development I', '6 misses left', 'r3', 'Low']]
export const Home = () => <div className="paper grid items-center gap-8 py-8 pr-5 pl-12 md:grid-cols-2 md:py-14">
  <div>
    <h1>Pass hobe toh?</h1>
    <p className="my-5 text-lg">Find out before the final does. See which class you can't miss and what marks you still need.</p>
    <div className="flex flex-wrap gap-3">
      <Link className={buttonVariants({ size: 'lg' })} to="/register">Create account</Link>
      <Link className={buttonVariants({ size: 'lg', variant: 'outline' })} to="/login">Sign in</Link>
    </div>
  </div>
  <div className="grid gap-4" aria-label="Example course list">
    <p className="text-sm text-muted-foreground">Example</p>
    {sample.map(([name, left, r, p]) => <div key={name} className={`${r} flex justify-between gap-2 rounded-lg border-2 border-primary bg-white p-4`}><div><h2>{name}</h2><p>{left}</p></div><b className="stamp">{p}</b></div>)}
  </div>
</div>
export function Auth({ register }) {
  const [msg, setMsg] = useState(null)
  function submit(e) {
    e.preventDefault()
    const email = new FormData(e.target).get('email').trim().toLowerCase()
    const ok = /^[^@\s]+@([a-z0-9-]+\.)*ac\.bd$/.test(email)
    setMsg(ok ? { text: 'Email accepted. Real sign-in starts when Firebase is connected.' } : { bad: true, text: 'Use your institutional email ending in ac.bd.' })
  }
  return <Card className="mx-auto max-w-sm"><CardContent>
    <PageHeading title={register ? 'Register' : 'Sign in'}>Use your university email.</PageHeading>
    <form onSubmit={submit} className="grid gap-3">
      <label>Email<Input name="email" type="email" required /></label>
      <label>Password<Input name="password" type="password" minLength={6} required /></label>
      {msg && <Alert variant={msg.bad ? 'destructive' : undefined}><AlertDescription>{msg.text}</AlertDescription></Alert>}
      <Button>{register ? 'Create account' : 'Sign in'}</Button>
      <Link className="text-sm underline" to={register ? '/login' : '/register'}>{register ? 'I already have an account' : 'Create an account'}</Link>
    </form>
  </CardContent></Card>
}
export const NotFound = () => <PageHeading title="Page not found"><Link className="underline" to="/">Go to the home page</Link></PageHeading>
