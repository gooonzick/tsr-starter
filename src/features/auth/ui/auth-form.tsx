import { z } from 'zod'
import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { signIn, signUp } from '@/shared/api/auth-client'
import { safeRedirectTarget } from '@/shared/lib/redirect'
import { useAppForm } from '@/shared/ui/form'
import { Tabs } from '@/shared/ui/tabs'
import { signInInput, signUpInput } from '@/shared/contracts/auth'

type Mode = 'signin' | 'signup'

// name is present in the form but unconstrained in sign-in mode
const signInFormSchema = signInInput.extend({ name: z.string() })

// The post-login target is passed in by the route (FSD: features must not
// import from @/routes).
export function AuthForm({ redirect }: { redirect?: string }) {
  const [mode, setMode] = useState<Mode>('signin')
  const [serverError, setServerError] = useState<string | null>(null)

  const navigate = useNavigate()

  const form = useAppForm({
    defaultValues: { name: '', email: '', password: '' },
    validators: {
      onSubmit: mode === 'signup' ? signUpInput : signInFormSchema,
    },
    onSubmit: async ({ value }) => {
      setServerError(null)
      try {
        const result =
          mode === 'signin'
            ? await signIn.email({
                email: value.email,
                password: value.password,
              })
            : await signUp.email({
                email: value.email,
                password: value.password,
                name: value.name,
              })
        // Better Auth returns `{ error }` rather than throwing on auth failures.
        if (result.error) {
          setServerError(
            result.error.message ??
              'Could not authenticate. Check your details and try again.',
          )
          return
        }
        await navigate({ to: safeRedirectTarget(redirect) })
      } catch {
        // Defensive: cover the case where the client DOES throw (network etc.).
        setServerError('Could not reach the server. Try again.')
      }
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        form.handleSubmit()
      }}
      className="grid gap-5"
    >
      <div className="grid gap-1.5">
        <span className="mono-eyebrow">// authenticate</span>
        <h1 className="display-title text-2xl text-[var(--text)]">
          {mode === 'signin' ? 'Sign in' : 'Create account'}
        </h1>
        <p className="text-sm text-[var(--text-dim)]">
          {mode === 'signin'
            ? 'Welcome back. Enter your credentials.'
            : 'Get started with a new account.'}
        </p>
      </div>

      <Tabs
        className="w-full"
        value={mode}
        onValueChange={(v) => {
          setMode(v as Mode)
          setServerError(null)
        }}
        options={[
          { value: 'signin', label: 'Sign in' },
          { value: 'signup', label: 'Sign up' },
        ]}
      />

      {mode === 'signup' && (
        <form.AppField name="name">
          {(field) => <field.TextField label="Name" />}
        </form.AppField>
      )}

      <form.AppField name="email">
        {(field) => <field.TextField label="Email" type="email" />}
      </form.AppField>

      <form.AppField name="password">
        {(field) => <field.TextField label="Password" type="password" />}
      </form.AppField>

      {serverError && (
        <p className="text-sm text-[var(--destructive)]">{serverError}</p>
      )}

      <form.AppForm>
        <form.SubmitButton>
          {mode === 'signin' ? 'Sign in' : 'Create account'}
        </form.SubmitButton>
      </form.AppForm>
    </form>
  )
}
