import { eq, desc, and, not } from 'drizzle-orm'
import type { DB } from '@/server/shared/db/index.server'
import { todos } from './todos.table'
import type { TodosRepository } from '../application/ports/todos-repository.port'
import type { Todo, NewTodo } from '../domain/todo'

// `.server.ts` => denied in the client bundle by import protection.
// This is the concrete adapter that implements the repository port using Drizzle.
export function makeTodosRepository(db: DB): TodosRepository {
  return {
    async list(ownerId: string): Promise<Todo[]> {
      const rows = await db
        .select()
        .from(todos)
        .where(eq(todos.ownerId, ownerId))
        .orderBy(desc(todos.createdAt))
      return rows.map(toDomain)
    },

    async create(input: NewTodo): Promise<Todo> {
      const [row] = await db
        .insert(todos)
        .values(input)
        .returning()
      return toDomain(row)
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
