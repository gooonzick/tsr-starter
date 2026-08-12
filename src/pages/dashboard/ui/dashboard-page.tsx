import { Link } from '@tanstack/react-router'
import { Card } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'

const HIGHLIGHTS = [
  {
    category: 'auth',
    title: 'Auth & sessions',
    body: 'Better Auth email/password with SSR-safe cookies and a server-side guard.',
  },
  {
    category: 'server',
    title: 'Clean-architecture server',
    body: 'Each context is a vertical slice: domain, application, infrastructure, delivery.',
  },
  {
    category: 'types',
    title: 'Type-safe server functions',
    body: 'createServerFn + zod contracts give end-to-end types with no codegen.',
  },
  {
    category: 'ui',
    title: 'Theming',
    body: 'Design-token CSS vars drive a CVA-based UI kit in light and dark.',
  },
]

// The authenticated user comes from the route context, passed in by the route
// (FSD: pages must not import from @/routes).
export default function DashboardPage({ user }: { user: { name: string } }) {
  return (
    <main className="page-wrap px-4 py-12">
      <section>
        <p className="mono-eyebrow mb-2">// dashboard</p>
        <h1 className="display-title text-3xl text-[var(--text)] sm:text-4xl">
          Welcome back, {user.name}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[var(--text-dim)]">
          This is your authenticated home. Explore the reference todos vertical
          below.
        </p>
        <div className="mt-6">
          <Button nativeButton={false} render={<Link to="/todos" />}>
            Open todos
          </Button>
        </div>
      </section>

      <hr className="my-8 border-t border-[var(--line)]" />

      <section className="grid gap-px overflow-hidden rounded border border-[var(--line)] bg-[var(--line)] sm:grid-cols-2">
        {HIGHLIGHTS.map((h) => (
          <Card
            key={h.title}
            className="rounded-none border-0 bg-[var(--surface)] p-5"
          >
            <p className="mono-eyebrow mb-2">{h.category}</p>
            <h3 className="display-title mb-1 text-base text-[var(--text)]">
              {h.title}
            </h3>
            <p className="m-0 text-sm text-[var(--text-dim)]">{h.body}</p>
          </Card>
        ))}
      </section>
    </main>
  )
}
