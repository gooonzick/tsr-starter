import { describe, expect, it } from 'vitest'
import { signInInput, signUpInput } from '@/shared/contracts/auth'

describe('signInInput schema', () => {
  it('parses a valid sign-in input', () => {
    const value = { email: 'a@b.com', password: 'password123' }
    expect(signInInput.parse(value)).toEqual(value)
  })

  it('rejects an invalid email', () => {
    expect(() =>
      signInInput.parse({ email: 'nope', password: 'password123' }),
    ).toThrow()
  })

  it('rejects a password shorter than 8 characters', () => {
    expect(() =>
      signInInput.parse({ email: 'a@b.com', password: 'short' }),
    ).toThrow()
  })
})

describe('signUpInput schema', () => {
  it('parses a valid sign-up input', () => {
    const value = { email: 'a@b.com', password: 'password123', name: 'Ada' }
    expect(signUpInput.parse(value)).toEqual(value)
  })

  it('rejects a missing/empty name', () => {
    expect(() =>
      signUpInput.parse({
        email: 'a@b.com',
        password: 'password123',
        name: '',
      }),
    ).toThrow()
  })
})
