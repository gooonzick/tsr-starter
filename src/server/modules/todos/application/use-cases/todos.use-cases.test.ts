import { describe, it, expect, beforeEach } from 'vitest'
import type { Todo, NewTodo } from '../../domain/todo'
import type {
  ListTodosQuery,
  TodosRepository,
} from '../ports/todos-repository.port'
import { makeCreateTodo } from './create-todo.use-case'
import { makeListTodos } from './list-todos.use-case'
import { makeToggleCompleteTodo } from './toggle-complete-todo.use-case'
import { makeDeleteTodo } from './delete-todo.use-case'
import { InvalidTodoError } from '../../domain/todo'

function encodeFakeCursor(ms: number, id: string): string {
  return Buffer.from(`${ms}|${id}`).toString('base64url')
}
function decodeFakeCursor(cursor: string): { ms: number; id: string } | null {
  const decoded = Buffer.from(cursor, 'base64url').toString('utf8')
  const sep = decoded.indexOf('|')
  if (sep === -1) return null
  const ms = Number(decoded.slice(0, sep))
  const id = decoded.slice(sep + 1)
  if (!Number.isFinite(ms) || id.length === 0) return null
  return { ms, id }
}

// Hand-written in-memory fake. Implements the port exactly — no mocking lib needed.
function makeFakeRepo(): TodosRepository & { _store: Todo[] } {
  const store: Todo[] = []
  return {
    _store: store,
    async list(query: ListTodosQuery) {
      // Filter by owner.
      let rows = store.filter((t) => t.ownerId === query.ownerId)
      // Status filter.
      if (query.status === 'active') rows = rows.filter((t) => !t.completed)
      if (query.status === 'completed') rows = rows.filter((t) => t.completed)
      // Case-insensitive substring search; '' => no filter.
      const term = query.search.trim().toLowerCase()
      if (term.length > 0)
        rows = rows.filter((t) => t.title.toLowerCase().includes(term))
      // Total order: createdAt desc, then id desc.
      rows = rows.sort((a, b) => {
        const byTime = b.createdAt.getTime() - a.createdAt.getTime()
        if (byTime !== 0) return byTime
        return a.id < b.id ? 1 : a.id > b.id ? -1 : 0
      })
      // Keyset: keep rows strictly after the cursor.
      if (query.cursor) {
        const decoded = decodeFakeCursor(query.cursor)
        if (decoded) {
          rows = rows.filter(
            (t) =>
              t.createdAt.getTime() < decoded.ms ||
              (t.createdAt.getTime() === decoded.ms && t.id < decoded.id),
          )
        }
      }
      const slice = rows.slice(0, query.limit + 1)
      const hasMore = slice.length > query.limit
      const items = hasMore ? slice.slice(0, query.limit) : slice
      const last = items[items.length - 1]
      const nextCursor = hasMore
        ? encodeFakeCursor(last.createdAt.getTime(), last.id)
        : null
      return { items, nextCursor }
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
  const baseInput = {
    status: 'all' as const,
    search: '',
    cursor: null,
    limit: 20,
  }

  it("returns only the actor's todos", async () => {
    const repo = makeFakeRepo()
    await makeCreateTodo({ repo, actor: alice })({ title: 'Alice todo' })
    await makeCreateTodo({ repo, actor: bob })({ title: 'Bob todo' })

    const list = makeListTodos({ repo, actor: alice })
    const result = await list(baseInput)
    expect(result.items).toHaveLength(1)
    expect(result.items[0].title).toBe('Alice todo')
    expect(result.nextCursor).toBeNull()
  })

  it('returns an empty page when the actor has no todos', async () => {
    const repo = makeFakeRepo()
    const list = makeListTodos({ repo, actor: alice })
    const result = await list(baseInput)
    expect(result.items).toHaveLength(0)
    expect(result.nextCursor).toBeNull()
  })
})

describe('makeListTodos — pagination/filter/search', () => {
  // Insert with strictly increasing createdAt so ordering is deterministic.
  async function seed(repo: ReturnType<typeof makeFakeRepo>, titles: string[]) {
    const create = makeCreateTodo({ repo, actor: alice })
    const made: Todo[] = []
    for (let i = 0; i < titles.length; i++) {
      const todo = await create({ title: titles[i] })
      // Force a distinct, increasing timestamp.
      todo.createdAt = new Date(1_000 + i)
      made.push(todo)
    }
    return made
  }

  it('paginates with limit+1 and a non-null nextCursor, then ends with null', async () => {
    const repo = makeFakeRepo()
    await seed(repo, ['a', 'b', 'c', 'd', 'e'])
    const list = makeListTodos({ repo, actor: alice })

    const page1 = await list({
      status: 'all',
      search: '',
      cursor: null,
      limit: 2,
    })
    expect(page1.items).toHaveLength(2)
    expect(page1.nextCursor).not.toBeNull()

    const page2 = await list({
      status: 'all',
      search: '',
      cursor: page1.nextCursor,
      limit: 2,
    })
    expect(page2.items).toHaveLength(2)
    expect(page2.nextCursor).not.toBeNull()

    const page3 = await list({
      status: 'all',
      search: '',
      cursor: page2.nextCursor,
      limit: 2,
    })
    expect(page3.items).toHaveLength(1)
    expect(page3.nextCursor).toBeNull()

    // No row repeated across pages.
    const ids = [...page1.items, ...page2.items, ...page3.items].map(
      (t) => t.id,
    )
    expect(new Set(ids).size).toBe(5)
  })

  it('returns nextCursor null when matching rows <= limit', async () => {
    const repo = makeFakeRepo()
    await seed(repo, ['a', 'b'])
    const list = makeListTodos({ repo, actor: alice })
    const page = await list({
      status: 'all',
      search: '',
      cursor: null,
      limit: 20,
    })
    expect(page.items).toHaveLength(2)
    expect(page.nextCursor).toBeNull()
  })

  it('filters by status', async () => {
    const repo = makeFakeRepo()
    const made = await seed(repo, ['keep-active', 'mark-done'])
    await makeToggleCompleteTodo({ repo, actor: alice })({ id: made[1].id })
    const list = makeListTodos({ repo, actor: alice })

    const active = await list({
      status: 'active',
      search: '',
      cursor: null,
      limit: 20,
    })
    expect(active.items.map((t) => t.title)).toEqual(['keep-active'])

    const completed = await list({
      status: 'completed',
      search: '',
      cursor: null,
      limit: 20,
    })
    expect(completed.items.map((t) => t.title)).toEqual(['mark-done'])

    const all = await list({
      status: 'all',
      search: '',
      cursor: null,
      limit: 20,
    })
    expect(all.items).toHaveLength(2)
  })

  it('searches case-insensitively by title substring', async () => {
    const repo = makeFakeRepo()
    await seed(repo, ['Buy Milk', 'Walk dog'])
    const list = makeListTodos({ repo, actor: alice })
    const result = await list({
      status: 'all',
      search: 'milk',
      cursor: null,
      limit: 20,
    })
    expect(result.items.map((t) => t.title)).toEqual(['Buy Milk'])
  })

  it('combines status + search', async () => {
    const repo = makeFakeRepo()
    const made = await seed(repo, ['Milk active', 'Milk done', 'Other'])
    await makeToggleCompleteTodo({ repo, actor: alice })({ id: made[1].id })
    const list = makeListTodos({ repo, actor: alice })
    const result = await list({
      status: 'active',
      search: 'milk',
      cursor: null,
      limit: 20,
    })
    expect(result.items.map((t) => t.title)).toEqual(['Milk active'])
  })
})

describe('makeToggleCompleteTodo', () => {
  let repo: ReturnType<typeof makeFakeRepo>
  let aliceTodo: Todo

  beforeEach(async () => {
    repo = makeFakeRepo()
    aliceTodo = await makeCreateTodo({ repo, actor: alice })({
      title: 'Toggle me',
    })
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
    aliceTodo = await makeCreateTodo({ repo, actor: alice })({
      title: 'Delete me',
    })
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
