import { createServerFn } from '@tanstack/react-start'
import { authMiddleware } from '@/server/shared/middleware/auth.middleware'
import { makeTodosRepository } from '../infrastructure/todos-repository.drizzle.server'
import { makeCreateTodo } from '../application/use-cases/create-todo.use-case'
import { makeListTodos } from '../application/use-cases/list-todos.use-case'
import { makeToggleCompleteTodo } from '../application/use-cases/toggle-complete-todo.use-case'
import { makeDeleteTodo } from '../application/use-cases/delete-todo.use-case'
import {
  createTodoInput,
  toggleTodoInput,
  deleteTodoInput,
  listTodosInput,
} from '@/shared/contracts/todos'

// The serverFn is the delivery layer (a controller). It is THIN: enforce auth
// (via middleware) -> validate input -> build deps from the middleware context
// -> call the use-case. No business logic lives here.
//
// Authorization + ownership: `authMiddleware` injects `{ user, db }`; we pass
// `context.user` as the actor so ownership is derived from the session, never
// from client input.

export const listTodos = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .validator(listTodosInput)
  .handler(async ({ data, context }) => {
    const repo = makeTodosRepository(context.db)
    return makeListTodos({ repo, actor: context.user })(data)
  })

export const createTodo = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(createTodoInput)
  .handler(async ({ data, context }) => {
    const repo = makeTodosRepository(context.db)
    return makeCreateTodo({ repo, actor: context.user })(data)
  })

export const toggleTodo = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(toggleTodoInput)
  .handler(async ({ data, context }) => {
    const repo = makeTodosRepository(context.db)
    return makeToggleCompleteTodo({ repo, actor: context.user })(data)
  })

export const deleteTodo = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(deleteTodoInput)
  .handler(async ({ data, context }) => {
    const repo = makeTodosRepository(context.db)
    return makeDeleteTodo({ repo, actor: context.user })(data)
  })
