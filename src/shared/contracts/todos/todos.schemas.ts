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
