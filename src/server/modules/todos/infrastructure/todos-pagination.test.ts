import { describe, it, expect } from 'vitest'
import { encodeCursor, decodeCursor } from './todos-repository.drizzle.server'
import type { Todo } from '../domain/todo'

const todo: Todo = {
  id: 'todo-123',
  ownerId: 'user-alice',
  title: 'x',
  completed: false,
  createdAt: new Date(1_700_000_000_000),
}

describe('cursor encode/decode', () => {
  it('round-trips createdAt + id', () => {
    const decoded = decodeCursor(encodeCursor(todo))
    expect(decoded).not.toBeNull()
    expect(decoded!.id).toBe('todo-123')
    expect(decoded!.createdAt.getTime()).toBe(1_700_000_000_000)
  })

  it('returns null on garbage input', () => {
    expect(decodeCursor('garbage')).toBeNull()
  })

  it('returns null when the id segment is empty', () => {
    const bad = Buffer.from('1700000000000|').toString('base64url')
    expect(decodeCursor(bad)).toBeNull()
  })
})
