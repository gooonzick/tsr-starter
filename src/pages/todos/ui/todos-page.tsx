import { useState } from 'react'
import { CreateTodoForm, TodosFilters, TodosList } from '@/features/todos'
import type { TodoStatus } from '@/shared/contracts/todos'

export default function TodosPage() {
  const [status, setStatus] = useState<TodoStatus>('all')
  const [search, setSearch] = useState('')

  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">Todos</p>
        <h1 className="display-title mb-3 text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
          Your todos
        </h1>
        <p className="m-0 mb-6 max-w-2xl text-sm text-[var(--sea-ink-soft)]">
          A reference vertical slice: server module (clean architecture) →
          serverFn (auth + validation) → TanStack Query → this page.
        </p>

        <div className="mb-6">
          <CreateTodoForm />
        </div>

        <div className="mb-6">
          <TodosFilters
            status={status}
            search={search}
            onStatusChange={setStatus}
            onSearchChange={setSearch}
          />
        </div>

        <TodosList status={status} search={search} />
      </section>
    </main>
  )
}
