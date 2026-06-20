import { useState } from 'react'
import { CreateTodoForm, TodosFilters, TodosList } from '@/features/todos'
import type { TodoStatus } from '@/shared/contracts/todos'

export default function TodosPage() {
  const [status, setStatus] = useState<TodoStatus>('all')
  const [search, setSearch] = useState('')

  return (
    <main className="page-wrap px-4 py-12">
      <section>
        <p className="mono-eyebrow mb-2">// todos</p>
        <h1 className="display-title text-3xl text-[var(--text)] sm:text-4xl">
          Your todos
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--text-dim)]">
          A reference vertical slice: server module (clean architecture) →
          serverFn (auth + validation) → TanStack Query → this page.
        </p>

        <div className="mt-8 border-y border-[var(--line)] py-4">
          <CreateTodoForm />
        </div>

        <div className="mt-6">
          <TodosFilters
            status={status}
            search={search}
            onStatusChange={setStatus}
            onSearchChange={setSearch}
          />
        </div>

        <div className="mt-6">
          <TodosList status={status} search={search} />
        </div>
      </section>
    </main>
  )
}
