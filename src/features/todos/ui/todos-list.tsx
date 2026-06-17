import { useTodos, useToggleTodo, useDeleteTodo } from '../api/todos.queries'
import { Button } from '@/shared/ui/button'
import type { Todo } from '@/server/modules/todos/api/todos.schemas'

export function TodosList() {
  const { data, isPending, isError, error } = useTodos()
  const toggleTodo = useToggleTodo()
  const deleteTodo = useDeleteTodo()

  if (isPending) {
    return <p className="text-sm text-[var(--sea-ink-soft)]">Loading todos…</p>
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Failed to load todos: {error.message}
      </p>
    )
  }

  if (data.length === 0) {
    return (
      <p className="text-sm text-[var(--sea-ink-soft)]">
        No todos yet — create your first one above.
      </p>
    )
  }

  return (
    <ul className="m-0 grid list-none gap-2 p-0">
      {data.map((todo: Todo) => (
        <li
          key={todo.id}
          className="flex items-center justify-between rounded-lg border border-input bg-background px-4 py-3"
        >
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo.mutate({ id: todo.id })}
              className="h-4 w-4 cursor-pointer accent-primary"
            />
            <span
              className={
                todo.completed
                  ? 'font-medium text-[var(--sea-ink-soft)] line-through'
                  : 'font-medium text-[var(--sea-ink)]'
              }
            >
              {todo.title}
            </span>
          </label>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => deleteTodo.mutate({ id: todo.id })}
            disabled={deleteTodo.isPending}
          >
            Delete
          </Button>
        </li>
      ))}
    </ul>
  )
}
