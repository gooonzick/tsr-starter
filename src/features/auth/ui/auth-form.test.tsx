import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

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

import { AuthForm } from './auth-form'

beforeEach(() => {
  signInEmail.mockClear().mockResolvedValue({ error: null })
  signUpEmail.mockClear().mockResolvedValue({ error: null })
  navigate.mockClear()
})
afterEach(cleanup)

describe('AuthForm', () => {
  it('sign-in mode has no Name field and signs in on valid input', async () => {
    const user = userEvent.setup()
    render(<AuthForm />)
    expect(screen.queryByLabelText(/name/i)).not.toBeInTheDocument()
    await user.type(screen.getByLabelText('Email'), 'a@b.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(signInEmail).toHaveBeenCalledWith({ email: 'a@b.com', password: 'password123' })
    expect(signUpEmail).not.toHaveBeenCalled()
    expect(navigate).toHaveBeenCalledWith({ to: '/dashboard' })
  })

  it('blocks submit on invalid email / short password', async () => {
    const user = userEvent.setup()
    render(<AuthForm />)
    await user.type(screen.getByLabelText('Email'), 'nope')
    await user.type(screen.getByLabelText('Password'), 'short')
    await user.tab()
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(signInEmail).not.toHaveBeenCalled()
    expect(signUpEmail).not.toHaveBeenCalled()
  })

  it('toggling to sign-up reveals Name and signs up', async () => {
    const user = userEvent.setup()
    render(<AuthForm />)
    await user.click(screen.getByRole('button', { name: /create one/i }))
    await user.type(screen.getByLabelText('Name'), 'Ada')
    await user.type(screen.getByLabelText('Email'), 'a@b.com')
    await user.type(screen.getByLabelText('Password'), 'password123')
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(signUpEmail).toHaveBeenCalledWith({
      email: 'a@b.com',
      password: 'password123',
      name: 'Ada',
    })
  })

  it('zod password validator fires (not HTML5): valid email + short password shows error', async () => {
    const user = userEvent.setup()
    render(<AuthForm />)
    await user.type(screen.getByLabelText('Email'), 'user@example.com')
    await user.type(screen.getByLabelText('Password'), 'short')
    await user.tab()
    expect(await screen.findByText('Password must be at least 8 characters')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(signInEmail).not.toHaveBeenCalled()
  })

  it('surfaces a server error and does not navigate', async () => {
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
