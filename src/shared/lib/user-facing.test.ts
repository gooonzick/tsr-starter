import { describe, expect, it } from 'vitest'
import { isUserFacing, stripUserFacing, userFacing } from './user-facing'

describe('user-facing marker', () => {
  it('round-trips a marked message', () => {
    const marked = userFacing('Title already taken')
    expect(isUserFacing(marked)).toBe(true)
    expect(stripUserFacing(marked)).toBe('Title already taken')
  })

  it('does not treat an arbitrary message as user-facing', () => {
    expect(isUserFacing('duplicate key value violates unique constraint')).toBe(
      false,
    )
  })

  it('preserves an empty payload', () => {
    expect(stripUserFacing(userFacing(''))).toBe('')
  })
})
