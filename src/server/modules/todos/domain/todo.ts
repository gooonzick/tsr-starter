// Pure domain. No framework, no DB, no zod. Just rules + types.
//
// Innermost layer: dependencies point inward. Other layers import from
// `domain`; `domain` imports from nobody.

export interface Todo {
  id: string
  ownerId: string
  title: string
  completed: boolean
  createdAt: Date
}

export interface NewTodo {
  ownerId: string
  title: string
}

export class InvalidTodoError extends Error {}

// A tiny invariant to show where business rules live.
export function assertTodoIsValid(todo: NewTodo): void {
  if (todo.title.trim().length === 0) {
    throw new InvalidTodoError('title is required')
  }
}
