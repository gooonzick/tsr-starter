import { describe, expect, it } from 'vitest'
import {
  caughtErrorMessage,
  firstFormErrorMessage,
  firstZodErrorMessage,
  userFacing,
} from './form-errors'

describe('caughtErrorMessage', () => {
  it('masks an unmarked Error behind the fallback', () => {
    const err = new Error(
      'duplicate key value violates unique constraint "todos_pkey"',
    )
    expect(caughtErrorMessage(err, 'Something went wrong')).toBe(
      'Something went wrong',
    )
  })

  it('surfaces a userFacing-marked Error with the marker stripped', () => {
    expect(caughtErrorMessage(new Error(userFacing('Title taken')), 'fb')).toBe(
      'Title taken',
    )
  })

  it('surfaces a non-empty raw string verbatim', () => {
    expect(caughtErrorMessage('Pick a date', 'fb')).toBe('Pick a date')
  })

  it('falls back for a blank string', () => {
    expect(caughtErrorMessage('   ', 'fb')).toBe('fb')
  })

  it('falls back for a non-Error value', () => {
    expect(caughtErrorMessage({ nope: true }, 'fb')).toBe('fb')
  })
})

describe('firstZodErrorMessage', () => {
  it('prefixes the path for a field error', () => {
    expect(
      firstZodErrorMessage({
        issues: [{ message: 'Required', path: ['title'] }],
      }),
    ).toBe('title: Required')
  })

  it('omits the prefix for a root error', () => {
    expect(
      firstZodErrorMessage({ issues: [{ message: 'Bad form', path: [] }] }),
    ).toBe('Bad form')
  })

  it('handles an empty issue list', () => {
    expect(firstZodErrorMessage({ issues: [] })).toBe('Invalid input')
  })
})

describe('firstFormErrorMessage', () => {
  it('returns null when there are no errors', () => {
    expect(firstFormErrorMessage(null, 'fb')).toBeNull()
    expect(firstFormErrorMessage([], 'fb')).toBeNull()
  })

  it('walks a nested structure for the first message', () => {
    expect(
      firstFormErrorMessage([{ nested: [{ message: 'boom' }] }], 'fb'),
    ).toBe('boom')
  })

  it('falls back when errors exist but carry no message', () => {
    expect(firstFormErrorMessage([{}], 'fb')).toBe('fb')
  })
})
