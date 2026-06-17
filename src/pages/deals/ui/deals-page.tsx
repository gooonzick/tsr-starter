import { CreateDealForm, DealsList } from '@/features/deals'

export default function DealsPage() {
  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">Deals</p>
        <h1 className="display-title mb-3 text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
          Your pipeline
        </h1>
        <p className="m-0 mb-6 max-w-2xl text-sm text-[var(--sea-ink-soft)]">
          A reference vertical slice: server module (clean architecture) →
          serverFn (auth + validation) → TanStack Query → this page.
        </p>

        <div className="mb-8">
          <CreateDealForm />
        </div>

        <DealsList />
      </section>
    </main>
  )
}
