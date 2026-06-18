import { z } from 'zod'
import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { signIn, signUp } from '@/shared/api/auth-client'
import { Route as LoginRoute } from '@/routes/login'
import { safeRedirectTarget } from '@/shared/lib/redirect'
import { useAppForm } from '@/shared/ui/form'
import { signInInput, signUpInput } from '@/shared/contracts/auth'

type Mode = 'signin' | 'signup'

// name is present in the form but unconstrained in sign-in mode
const signInFormSchema = signInInput.extend({ name: z.string() })

export function AuthForm() {
  const [mode, setMode] = useState<Mode>('signin')
  const [serverError, setServerError] = useState<string | null>(null)

  const navigate = useNavigate()
  const { redirect } = LoginRoute.useSearch()

  const form = useAppForm({
    defaultValues: { name: '', email: '', password: '' },
    validators: { onSubmit: mode === 'signup' ? signUpInput : signInFormSchema },
    onSubmit: async ({ value }) => {
      setServerError(null)
      try {
        const result =
          mode === 'signin'
            ? await signIn.email({ email: value.email, password: value.password })
            : await signUp.email({
                email: value.email,
                password: value.password,
                name: value.name,
              })
        // Better Auth returns `{ error }` rather than throwing on auth failures.
        if (result.error) {
          setServerError(result.error.message ?? 'Something went wrong')
          return
        }
        await navigate({ to: safeRedirectTarget(redirect) })
      } catch {
        // Defensive: cover the case where the client DOES throw (network etc.).
        setServerError('Something went wrong')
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
      className="grid gap-4"
    >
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

      {serverError && <p className="text-sm text-destructive">{serverError}</p>}

      <form.AppForm>
        <form.SubmitButton>
          {mode === 'signin' ? 'Sign in' : 'Create account'}
        </form.SubmitButton>
      </form.AppForm>

      <button
        type="button"
        onClick={() => {
          setMode((m) => (m === 'signin' ? 'signup' : 'signin'))
          setServerError(null)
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
