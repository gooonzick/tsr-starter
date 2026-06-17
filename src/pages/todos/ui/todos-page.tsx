import { CreateTodoForm, TodosList } from '@/features/todos'
import {assertTodoIsValid} from '@/server/modules/todos/domain/todo'
import type {Todo} from '@/server/modules/todos/domain/todo';

export default function TodosPage() {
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

        <div className="mb-8">
          <CreateTodoForm />
        </div>

        <TodosList />
      </section>
    </main>
  )
}
