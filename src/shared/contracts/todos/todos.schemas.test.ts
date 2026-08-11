import { describe, expect, it } from 'vitest'
import { createTodoInput } from '@/shared/contracts/todos'
import {
  listTodosInput,
  listTodosResult,
  TODO_STATUSES,
  DEFAULT_TODOS_LIMIT,
  MAX_TODOS_LIMIT,
} from './todos.schemas'

describe('createTodoInput schema', () => {
  it('parses a valid input', () => {
    expect(createTodoInput.parse({ title: 'Buy milk' })).toEqual({
      title: 'Buy milk',
    })
  })

  it('rejects an empty title', () => {
    expect(() => createTodoInput.parse({ title: '' })).toThrow()
  })
})

describe('listTodosInput', () => {
  it('applies defaults on empty input', () => {
    const parsed = listTodosInput.parse({})
    expect(parsed).toEqual({
      status: 'all',
      search: '',
      limit: DEFAULT_TODOS_LIMIT,
      cursor: undefined,
    })
  })

  it('trims search and accepts a valid status', () => {
    const parsed = listTodosInput.parse({
      status: 'active',
      search: '  milk  ',
    })
    expect(parsed.status).toBe('active')
    expect(parsed.search).toBe('milk')
  })

  it('rejects an unknown status', () => {
    expect(() => listTodosInput.parse({ status: 'archived' })).toThrow()
  })

  it('rejects a limit above the max', () => {
    expect(() => listTodosInput.parse({ limit: MAX_TODOS_LIMIT + 1 })).toThrow()
  })

  it('accepts a null cursor', () => {
    expect(listTodosInput.parse({ cursor: null }).cursor).toBeNull()
  })
})

describe('listTodosResult', () => {
  it('validates items + nullable nextCursor', () => {
    const now = new Date()
    const parsed = listTodosResult.parse({
      items: [
        { id: '1', ownerId: 'u', title: 't', completed: false, createdAt: now },
      ],
      nextCursor: null,
    })
    expect(parsed.items).toHaveLength(1)
    expect(parsed.nextCursor).toBeNull()
  })
})

describe('TODO_STATUSES', () => {
  it('lists all, active, completed in order', () => {
    expect(TODO_STATUSES).toEqual(['all', 'active', 'completed'])
  })
})
