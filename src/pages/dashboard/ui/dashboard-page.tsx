import { Link } from '@tanstack/react-router'
import { Route as AuthedRoute } from '@/routes/_authed'
import { Card } from '@/shared/ui/card'
import { Button } from '@/shared/ui/button'

const HIGHLIGHTS = [
  { title: 'Auth & sessions', body: 'Better Auth email/password with SSR-safe cookies and a server-side guard.' },
  { title: 'Clean-architecture server', body: 'Each context is a vertical slice: domain, application, infrastructure, delivery.' },
  { title: 'Type-safe server functions', body: 'createServerFn + zod contracts give end-to-end types with no codegen.' },
  { title: 'Theming', body: 'Design-token CSS vars drive a CVA-based UI kit in light and dark.' },
]

export default function DashboardPage() {
  const { user } = AuthedRoute.useRouteContext()
  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rounded-2xl p-6 sm:p-8">
        <p className="island-kicker mb-2">Dashboard</p>
        <h1 className="display-title mb-3 text-3xl font-bold text-[var(--sea-ink)] sm:text-4xl">
          Welcome back, {user.name}
        </h1>
        <p className="m-0 mb-6 max-w-2xl text-sm text-[var(--sea-ink-soft)]">
          This is your authenticated home. Explore the reference todos vertical below.
        </p>
        <Button asChild>
          <Link to="/todos">Open todos</Link>
        </Button>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        {HIGHLIGHTS.map((h) => (
          <Card key={h.title} className="p-5">
            <h3 className="mb-1 text-sm font-semibold text-foreground">{h.title}</h3>
            <p className="m-0 text-sm text-muted-foreground">{h.body}</p>
          </Card>
        ))}
      </section>
    </main>
  )
}
