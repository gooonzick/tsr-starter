import { describe, it, expect, beforeEach } from 'vitest'
import type { Todo, NewTodo } from '../../domain/todo'
import type { TodosRepository } from '../ports/todos-repository.port'
import { makeCreateTodo } from './create-todo.use-case'
import { makeListTodos } from './list-todos.use-case'
import { makeToggleCompleteTodo } from './toggle-complete-todo.use-case'
import { makeDeleteTodo } from './delete-todo.use-case'
import { InvalidTodoError } from '../../domain/todo'

// Hand-written in-memory fake. Implements the port exactly — no mocking lib needed.
function makeFakeRepo(): TodosRepository & { _store: Todo[] } {
  const store: Todo[] = []
  return {
    _store: store,
    async list(ownerId: string) {
      return store.filter((t) => t.ownerId === ownerId)
    },
    async create(input: NewTodo) {
      const todo: Todo = {
        id: crypto.randomUUID(),
        ownerId: input.ownerId,
        title: input.title,
        completed: false,
        createdAt: new Date(),
      }
      store.push(todo)
      return todo
    },
    async toggleComplete(id: string, ownerId: string) {
      const todo = store.find((t) => t.id === id && t.ownerId === ownerId)
      if (!todo) return null
      todo.completed = !todo.completed
      return todo
    },
    async delete(id: string, ownerId: string) {
      const idx = store.findIndex((t) => t.id === id && t.ownerId === ownerId)
      if (idx === -1) return false
      store.splice(idx, 1)
      return true
    },
  }
}

const alice = { id: 'user-alice' }
const bob = { id: 'user-bob' }

describe('makeCreateTodo', () => {
  it('assigns ownerId from actor, not from input', async () => {
    const repo = makeFakeRepo()
    const create = makeCreateTodo({ repo, actor: alice })
    const todo = await create({ title: 'Buy milk' })
    expect(todo.ownerId).toBe(alice.id)
  })

  it('throws InvalidTodoError for empty title', async () => {
    const repo = makeFakeRepo()
    const create = makeCreateTodo({ repo, actor: alice })
    await expect(create({ title: '' })).rejects.toThrow(InvalidTodoError)
  })

  it('throws InvalidTodoError for whitespace-only title', async () => {
    const repo = makeFakeRepo()
    const create = makeCreateTodo({ repo, actor: alice })
    await expect(create({ title: '   ' })).rejects.toThrow(InvalidTodoError)
  })

  it('persists the todo via repo.create', async () => {
    const repo = makeFakeRepo()
    const create = makeCreateTodo({ repo, actor: alice })
    await create({ title: 'Buy milk' })
    expect(repo._store).toHaveLength(1)
    expect(repo._store[0].title).toBe('Buy milk')
  })
})

describe('makeListTodos', () => {
  it("returns only the actor's todos", async () => {
    const repo = makeFakeRepo()
    const createAlice = makeCreateTodo({ repo, actor: alice })
    const createBob = makeCreateTodo({ repo, actor: bob })
    await createAlice({ title: 'Alice todo' })
    await createBob({ title: 'Bob todo' })

    const list = makeListTodos({ repo, actor: alice })
    const results = await list()
    expect(results).toHaveLength(1)
    expect(results[0].title).toBe('Alice todo')
  })

  it('returns empty array when actor has no todos', async () => {
    const repo = makeFakeRepo()
    const list = makeListTodos({ repo, actor: alice })
    const results = await list()
    expect(results).toHaveLength(0)
  })
})

describe('makeToggleCompleteTodo', () => {
  let repo: ReturnType<typeof makeFakeRepo>
  let aliceTodo: Todo

  beforeEach(async () => {
    repo = makeFakeRepo()
    aliceTodo = await makeCreateTodo({ repo, actor: alice })({ title: 'Toggle me' })
  })

  it('flips completed from false to true', async () => {
    const toggle = makeToggleCompleteTodo({ repo, actor: alice })
    const result = await toggle({ id: aliceTodo.id })
    expect(result?.completed).toBe(true)
  })

  it('flips completed from true back to false', async () => {
    const toggle = makeToggleCompleteTodo({ repo, actor: alice })
    await toggle({ id: aliceTodo.id })
    const result = await toggle({ id: aliceTodo.id })
    expect(result?.completed).toBe(false)
  })

  it("returns null when toggling another user's todo", async () => {
    const toggle = makeToggleCompleteTodo({ repo, actor: bob })
    const result = await toggle({ id: aliceTodo.id })
    expect(result).toBeNull()
  })

  it("leaves alice's todo unchanged when bob tries to toggle it", async () => {
    const toggle = makeToggleCompleteTodo({ repo, actor: bob })
    await toggle({ id: aliceTodo.id })
    expect(repo._store[0].completed).toBe(false)
  })

  it('returns null when the todo id does not exist', async () => {
    const toggle = makeToggleCompleteTodo({ repo, actor: alice })
    const result = await toggle({ id: 'nonexistent-id' })
    expect(result).toBeNull()
  })
})

describe('makeDeleteTodo', () => {
  let repo: ReturnType<typeof makeFakeRepo>
  let aliceTodo: Todo

  beforeEach(async () => {
    repo = makeFakeRepo()
    aliceTodo = await makeCreateTodo({ repo, actor: alice })({ title: 'Delete me' })
  })

  it('returns true and removes the row when owner deletes', async () => {
    const del = makeDeleteTodo({ repo, actor: alice })
    const result = await del({ id: aliceTodo.id })
    expect(result).toBe(true)
    expect(repo._store).toHaveLength(0)
  })

  it('returns false (no-op) when another user tries to delete', async () => {
    const del = makeDeleteTodo({ repo, actor: bob })
    const result = await del({ id: aliceTodo.id })
    expect(result).toBe(false)
    expect(repo._store).toHaveLength(1)
  })

  it('returns false when deleting an already-deleted todo', async () => {
    const del = makeDeleteTodo({ repo, actor: alice })
    await del({ id: aliceTodo.id })
    const result = await del({ id: aliceTodo.id })
    expect(result).toBe(false)
    expect(repo._store).toHaveLength(0)
  })
})
