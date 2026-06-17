import type { Todo, NewTodo } from '../../domain/todo'

// Query options for listing; ownership is bound here, never trusted from client input.
export interface ListTodosQuery {
  ownerId: string
  status: 'all' | 'active' | 'completed'
  search: string // '' means no filter
  cursor: string | null
  limit: number
}

export interface ListTodosPage {
  items: Todo[]
  nextCursor: string | null
}

// The application layer depends on this abstraction, not on Drizzle.
// Infrastructure implements it; use-cases consume it via dependency injection.
export interface TodosRepository {
  list: (query: ListTodosQuery) => Promise<ListTodosPage>
  create: (input: NewTodo) => Promise<Todo>
  // Scoped by ownerId so a user can only toggle their own todo.
  // Returns the updated row, or null if no matching (id, ownerId) row exists.
  toggleComplete: (id: string, ownerId: string) => Promise<Todo | null>
  // Scoped by ownerId. No-op (returns false) if nothing matched.
  delete: (id: string, ownerId: string) => Promise<boolean>
}
