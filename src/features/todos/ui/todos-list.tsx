import { useEffect, useRef } from 'react'
import {
  useInfiniteTodos,
  useToggleTodo,
  useDeleteTodo,
} from '../api/todos.queries'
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
  useEffect(() => {
    isFetchingRef.current = isFetchingNextPage
  })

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
    return <p className="text-sm text-[var(--text-dim)]">Loading todos…</p>
  }
  if (isError) {
    return (
      <p className="text-sm text-[var(--destructive)]">
        Couldn’t load todos: {error.message}. Try again.
      </p>
    )
  }

  const items = data.pages.flatMap((p) => p.items)

  if (items.length === 0) {
    return (
      <p className="text-sm text-[var(--text-dim)]">
        {search.trim() || status !== 'all'
          ? 'No todos match your filters.'
          : 'No todos yet. Add your first above.'}
      </p>
    )
  }

  return (
    <>
      <p className="mb-3 font-mono text-xs text-[var(--text-dim)]">
        {items.length} {items.length === 1 ? 'item' : 'items'}
      </p>
      <ul className="m-0 grid list-none gap-0 p-0">
        {items.map((todo: Todo) => (
          <li
            key={todo.id}
            className="group flex items-center justify-between gap-3 border-b border-[var(--line)] py-3"
          >
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => toggleTodo.mutate({ id: todo.id })}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border border-[var(--line-strong)] bg-transparent text-[var(--primary-foreground)] transition-colors peer-checked:border-[var(--brand)] peer-checked:bg-[var(--brand)] peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50"
              >
                {todo.completed && (
                  <svg
                    viewBox="0 0 16 16"
                    className="h-3 w-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="square"
                  >
                    <path d="M3.5 8.5l3 3 6-7" />
                  </svg>
                )}
              </span>
              <span
                className={
                  todo.completed
                    ? 'truncate text-[var(--text-faint)] line-through'
                    : 'truncate text-[var(--text)]'
                }
              >
                {todo.title}
              </span>
            </label>

            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden font-mono text-xs text-[var(--text-faint)] sm:inline">
                {todo.createdAt.toLocaleDateString()}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => deleteTodo.mutate({ id: todo.id })}
                disabled={deleteTodo.isPending}
                className="text-[var(--text-faint)] opacity-0 transition-opacity hover:text-[var(--destructive)] focus-visible:opacity-100 group-hover:opacity-100"
              >
                Delete
              </Button>
            </div>
          </li>
        ))}
      </ul>
      {hasNextPage && <div ref={sentinelRef} className="h-8" aria-hidden />}
      {isFetchingNextPage && (
        <p className="mt-2 text-sm text-[var(--text-dim)]">Loading more…</p>
      )}
    </>
  )
}
