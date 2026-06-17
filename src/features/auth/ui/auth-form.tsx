import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { signIn, signUp } from '@/shared/api/auth-client'
import { Route as LoginRoute } from '@/routes/login'
import { safeRedirectTarget } from '@/shared/lib/redirect'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'

type Mode = 'signin' | 'signup'

export function AuthForm() {
  const [mode, setMode] = useState<Mode>('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const navigate = useNavigate()
  const { redirect } = LoginRoute.useSearch()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setPending(true)
    try {
      const result =
        mode === 'signin'
          ? await signIn.email({ email, password })
          : await signUp.email({ email, password, name })
      if (result.error) {
        setError(result.error.message ?? 'Something went wrong')
        return
      }
      await navigate({ to: safeRedirectTarget(redirect) })
    } catch {
      setError('Something went wrong')
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-1">
        <h1 className="text-lg font-semibold text-foreground">
          {mode === 'signin' ? 'Sign in' : 'Create account'}
        </h1>
        <p className="text-sm text-muted-foreground">
          {mode === 'signin'
            ? 'Welcome back. Enter your credentials.'
            : 'Get started with a new account.'}
        </p>
      </div>

      {mode === 'signup' && (
        <div className="grid gap-1.5">
          <Label htmlFor="auth-name">Name</Label>
          <Input
            id="auth-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
      )}

      <div className="grid gap-1.5">
        <Label htmlFor="auth-email">Email</Label>
        <Input
          id="auth-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="auth-password">Password</Label>
        <Input
          id="auth-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
        />
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <Button type="submit" disabled={pending}>
        {pending ? 'Please wait…' : mode === 'signin' ? 'Sign in' : 'Create account'}
      </Button>

      <button
        type="button"
        onClick={() => {
          setMode((m) => (m === 'signin' ? 'signup' : 'signin'))
          setError(null)
        }}
        className="text-sm text-muted-foreground underline-offset-4 hover:underline"
      >
        {mode === 'signin'
          ? "Don't have an account? Create one"
          : 'Already have an account? Sign in'}
      </button>
    </form>
  )
}
