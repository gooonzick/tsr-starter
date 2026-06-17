import { useEffect, useRef } from 'react'
import { useInfiniteTodos, useToggleTodo, useDeleteTodo } from '../api/todos.queries'
import { Button } from '@/shared/ui/button'
import type { Todo, TodoStatus } from '@/shared/contracts/todos'

interface TodosListProps {
  status: TodoStatus
  search: string
}

export function TodosList({ status, search }: TodosListProps) {
  const {
    data,
    isPending,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteTodos({ status, search })

  const toggleTodo = useToggleTodo()
  const deleteTodo = useDeleteTodo()
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const isFetchingRef = useRef(isFetchingNextPage)
  useEffect(() => { isFetchingRef.current = isFetchingNextPage })

  useEffect(() => {
    const el = sentinelRef.current
    if (!el || !hasNextPage) return
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !isFetchingRef.current) {
        void fetchNextPage()
      }
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasNextPage, fetchNextPage])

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

  const items = data.pages.flatMap((p) => p.items)

  if (items.length === 0) {
    return (
      <p className="text-sm text-[var(--sea-ink-soft)]">
        {search.trim() || status !== 'all'
          ? 'No todos match your filters.'
          : 'No todos yet — create your first one above.'}
      </p>
    )
  }

  return (
    <>
      <ul className="m-0 grid list-none gap-2 p-0">
        {items.map((todo: Todo) => (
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
      {hasNextPage && <div ref={sentinelRef} className="h-8" aria-hidden />}
      {isFetchingNextPage && (
        <p className="mt-2 text-sm text-[var(--sea-ink-soft)]">Loading more…</p>
      )}
    </>
  )
}
