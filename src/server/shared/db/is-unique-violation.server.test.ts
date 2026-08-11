import { describe, expect, it } from 'vitest'
import { isUniqueViolation } from './is-unique-violation.server'

describe('isUniqueViolation', () => {
  it('finds a 23505 nested three levels deep in the cause chain', () => {
    const root = { code: '23505', constraint: 'todos_owner_title_unique' }
    const mid = { cause: root }
    const outer = { cause: mid }
    expect(isUniqueViolation(outer, 'todos_owner_title_unique')).toBe(true)
  })

  it('returns false for a different constraint', () => {
    const err = { code: '23505', constraint: 'other_unique' }
    expect(isUniqueViolation(err, 'todos_owner_title_unique')).toBe(false)
  })

  it('returns false for a non-unique error code', () => {
    const err = { code: '23503', constraint: 'todos_owner_title_unique' }
    expect(isUniqueViolation(err, 'todos_owner_title_unique')).toBe(false)
  })

  it('terminates on a self-referential cause cycle', () => {
    const err: { code: string; cause?: unknown } = { code: '42P01' }
    err.cause = err
    expect(isUniqueViolation(err, 'anything')).toBe(false)
  })

  it('returns false for null/undefined', () => {
    expect(isUniqueViolation(null, 'x')).toBe(false)
    expect(isUniqueViolation(undefined, 'x')).toBe(false)
  })
})
