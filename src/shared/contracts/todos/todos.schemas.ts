import { z } from 'zod'

// No `.server`/`.functions` suffix => client-safe. Single source of truth for
// the todos contract. Client features derive their types from here via
// `z.infer` — no duplicated interfaces across client and server.

export const todoSchema = z.object({
  id: z.string(),
  ownerId: z.string(),
  title: z.string(),
  completed: z.boolean(),
  createdAt: z.date(),
})

export const createTodoInput = z.object({
  title: z.string().min(1),
})

export const toggleTodoInput = z.object({
  id: z.string().min(1),
})

export const deleteTodoInput = z.object({
  id: z.string().min(1),
})

export type Todo = z.infer<typeof todoSchema>
export type CreateTodoInput = z.infer<typeof createTodoInput>
export type ToggleTodoInput = z.infer<typeof toggleTodoInput>
export type DeleteTodoInput = z.infer<typeof deleteTodoInput>

export const TODO_STATUSES = ['all', 'active', 'completed'] as const
export const todoStatusSchema = z.enum(TODO_STATUSES)

export const DEFAULT_TODOS_LIMIT = 20
export const MAX_TODOS_LIMIT = 50

export const listTodosInput = z.object({
  status: todoStatusSchema.default('all'),
  search: z.string().trim().max(200).default(''),
  cursor: z.string().nullish(),
  limit: z
    .number()
    .int()
    .min(1)
    .max(MAX_TODOS_LIMIT)
    .default(DEFAULT_TODOS_LIMIT),
})

export const listTodosResult = z.object({
  items: z.array(todoSchema),
  nextCursor: z.string().nullable(),
})

export type TodoStatus = z.infer<typeof todoStatusSchema>
export type ListTodosInput = z.infer<typeof listTodosInput>
export type ListTodosResult = z.infer<typeof listTodosResult>
