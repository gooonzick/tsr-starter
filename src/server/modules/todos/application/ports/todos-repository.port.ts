import type { Todo, NewTodo } from '../../domain/todo'

// The application layer depends on this abstraction, not on Drizzle.
// Infrastructure implements it; use-cases consume it via dependency injection.
export interface TodosRepository {
  list: (ownerId: string) => Promise<Todo[]>
  create: (input: NewTodo) => Promise<Todo>
  // Scoped by ownerId so a user can only toggle their own todo.
  // Returns the updated row, or null if no matching (id, ownerId) row exists.
  toggleComplete: (id: string, ownerId: string) => Promise<Todo | null>
  // Scoped by ownerId. No-op (returns false) if nothing matched.
  delete: (id: string, ownerId: string) => Promise<boolean>
}
