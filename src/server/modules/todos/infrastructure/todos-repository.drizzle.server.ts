import { eq, desc, and, not, ilike, or, lt } from 'drizzle-orm'
import type { SQL } from 'drizzle-orm'
import type { DB } from '@/server/shared/db/index.server'
import { isUniqueViolation } from '@/server/shared/db/is-unique-violation.server'
import { userFacing } from '@/shared/lib/user-facing'
import { todos } from './todos.table'
import type {
  ListTodosPage,
  ListTodosQuery,
  TodosRepository,
} from '../application/ports/todos-repository.port'
import type { Todo, NewTodo } from '../domain/todo'

// Cursor = base64url of `${createdAtEpochMs}|${id}`. Opaque to the client.
// Exported so the encode/decode logic is unit-testable without a DB.
export function encodeCursor(todo: Todo): string {
  return Buffer.from(`${todo.createdAt.getTime()}|${todo.id}`).toString(
    'base64url',
  )
}

export function decodeCursor(
  cursor: string,
): { createdAt: Date; id: string } | null {
  try {
    const decoded = Buffer.from(cursor, 'base64url').toString('utf8')
    const sep = decoded.indexOf('|')
    if (sep === -1) return null
    const ms = Number(decoded.slice(0, sep))
    const id = decoded.slice(sep + 1)
    if (!Number.isFinite(ms) || id.length === 0) return null
    return { createdAt: new Date(ms), id }
  } catch {
    return null
  }
}

// `.server.ts` => denied in the client bundle by import protection.
// This is the concrete adapter that implements the repository port using Drizzle.
export function makeTodosRepository(db: DB): TodosRepository {
  return {
    async list(query: ListTodosQuery): Promise<ListTodosPage> {
      const conditions: Array<SQL | undefined> = [
        eq(todos.ownerId, query.ownerId),
      ]

      if (query.status === 'active') conditions.push(eq(todos.completed, false))
      if (query.status === 'completed')
        conditions.push(eq(todos.completed, true))

      const term = query.search.trim()
      if (term.length > 0) {
        // ilike => case-insensitive; escape LIKE wildcards in user input.
        const escaped = term.replace(/[\\%_]/g, (c) => `\\${c}`)
        conditions.push(ilike(todos.title, `%${escaped}%`))
      }

      if (query.cursor) {
        const decoded = decodeCursor(query.cursor)
        // Invalid cursor => ignore it (return from the start) rather than throw.
        if (decoded) {
          // Keyset: rows strictly "after" the cursor in (createdAt desc, id desc) order.
          conditions.push(
            or(
              lt(todos.createdAt, decoded.createdAt),
              and(
                eq(todos.createdAt, decoded.createdAt),
                lt(todos.id, decoded.id),
              ),
            ),
          )
        }
      }

      const rows = await db
        .select()
        .from(todos)
        .where(and(...conditions.filter(Boolean)))
        .orderBy(desc(todos.createdAt), desc(todos.id))
        .limit(query.limit + 1) // +1 to detect another page

      const hasMore = rows.length > query.limit
      const pageRows = hasMore ? rows.slice(0, query.limit) : rows
      const items = pageRows.map(toDomain)
      const nextCursor =
        hasMore && items.length > 0
          ? encodeCursor(items[items.length - 1])
          : null

      return { items, nextCursor }
    },

    async create(input: NewTodo): Promise<Todo> {
      try {
        const [row] = await db.insert(todos).values(input).returning()
        return toDomain(row)
      } catch (err) {
        // Map an infrastructure constraint collision to a domain error the user
        // may see. Everything else propagates unchanged and stays masked by
        // caughtErrorMessage in the UI.
        if (isUniqueViolation(err, 'todos_owner_title_unique')) {
          throw new Error(userFacing('You already have a todo with that title'))
        }
        throw err
      }
    },

    async toggleComplete(id: string, ownerId: string): Promise<Todo | null> {
      const rows = await db
        .update(todos)
        .set({ completed: not(todos.completed) })
        .where(and(eq(todos.id, id), eq(todos.ownerId, ownerId)))
        .returning()
      if (rows.length === 0) return null
      return toDomain(rows[0])
    },

    async delete(id: string, ownerId: string): Promise<boolean> {
      const rows = await db
        .delete(todos)
        .where(and(eq(todos.id, id), eq(todos.ownerId, ownerId)))
        .returning()
      return rows.length > 0
    },
  }
}

// Pass-through — no numeric coercion needed unlike deals' amount field.
function toDomain(row: typeof todos.$inferSelect): Todo {
  return { ...row }
}
