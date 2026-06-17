import { describe, expect, it } from 'vitest'
import { createTodoInput } from '@/shared/contracts/todos'

describe('createTodoInput schema', () => {
  it('parses a valid input', () => {
    expect(createTodoInput.parse({ title: 'Buy milk' })).toEqual({ title: 'Buy milk' })
  })

  it('rejects an empty title', () => {
    expect(() => createTodoInput.parse({ title: '' })).toThrow()
  })
})
