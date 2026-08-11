import { describe, it, expect } from 'vitest'
import { assertTodoIsValid, InvalidTodoError } from './todo'

describe('assertTodoIsValid', () => {
  it('throws InvalidTodoError when title is empty', () => {
    expect(() => assertTodoIsValid({ ownerId: 'u1', title: '' })).toThrow(
      InvalidTodoError,
    )
  })

  it('throws InvalidTodoError when title is only whitespace', () => {
    expect(() => assertTodoIsValid({ ownerId: 'u1', title: '   ' })).toThrow(
      InvalidTodoError,
    )
  })

  it('does not throw for a valid title', () => {
    expect(() =>
      assertTodoIsValid({ ownerId: 'u1', title: 'Buy milk' }),
    ).not.toThrow()
  })
})
