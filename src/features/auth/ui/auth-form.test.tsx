import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthForm } from './auth-form'

const { signInEmail, signUpEmail, navigate } = vi.hoisted(() => ({
  signInEmail: vi.fn().mockResolvedValue({ error: null }),
  signUpEmail: vi.fn().mockResolvedValue({ error: null }),
  navigate: vi.fn(),
}))
vi.mock('@/shared/api/auth-client', () => ({
  signIn: { email: signInEmail },
  signUp: { email: signUpEmail },
}))

vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => navigate,
}))

vi.mock('@/routes/login', () => ({
  Route: { useSearch: () => ({ redirect: undefined }) },
}))

beforeEach(() => {
  signInEmail.mockClear().mockResolvedValue({ error: null })
  signUpEmail.mockClear().mockResolvedValue({ error: null })
  navigate.mockClear()
})
afterEach(cleanup)

describe('AuthForm', () => {
  it('sign-in valid → submits: no Name field, signIn.email called once, navigates to redirect target', async () => {
    const user = userEvent.setup()
    render(<AuthForm />)
    expect(screen.queryByLabelText(/name/i)).not.toBeInTheDocument()
    await user.type(screen.getByLabelText('Email'), 'a@b.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(signInEmail).toHaveBeenCalledOnce()
    expect(signInEmail).toHaveBeenCalledWith({ email: 'a@b.com', password: 'password123' })
    expect(signUpEmail).not.toHaveBeenCalled()
    expect(navigate).toHaveBeenCalledWith({ to: '/dashboard' })
  })

  it('sign-in invalid → blocked + zod error shown on submit (not blur)', async () => {
    const user = userEvent.setup()
    render(<AuthForm />)
    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Password'), 'short')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('Password must be at least 8 characters')).toBeInTheDocument()
    expect(signInEmail).not.toHaveBeenCalled()
  })

  it('blur on invalid field does NOT show validation error (on-submit-only validation)', async () => {
    const user = userEvent.setup()
    render(<AuthForm />)
    await user.type(screen.getByLabelText('Password'), 'short')
    await user.tab() // blur the password field without submitting
    expect(screen.queryByText('Password must be at least 8 characters')).not.toBeInTheDocument()
  })

  it('mode-aware: sign-up with empty Name is blocked by zod signUpInput', async () => {
    const user = userEvent.setup()
    render(<AuthForm />)
    await user.click(screen.getByRole('button', { name: /create one/i }))
    await user.type(screen.getByLabelText('Email'), 'a@b.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(await screen.findByText('Name is required')).toBeInTheDocument()
    expect(signUpEmail).not.toHaveBeenCalled()
  })

  it('sign-up valid → submits: signUp.email called with name, email, password', async () => {
    const user = userEvent.setup()
    render(<AuthForm />)
    await user.click(screen.getByRole('button', { name: /create one/i }))
    await user.type(screen.getByLabelText('Name'), 'Ada')
    await user.type(screen.getByLabelText('Email'), 'a@b.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(signUpEmail).toHaveBeenCalledOnce()
    expect(signUpEmail).toHaveBeenCalledWith({ email: 'a@b.com', password: 'password123', name: 'Ada' })
  })

  it('server error surfaces and navigate is not called', async () => {
    signInEmail.mockResolvedValueOnce({ error: { message: 'Bad creds' } })
    const user = userEvent.setup()
    render(<AuthForm />)
    await user.type(screen.getByLabelText('Email'), 'a@b.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('Bad creds')).toBeInTheDocument()
    expect(navigate).not.toHaveBeenCalled()
  })
})
