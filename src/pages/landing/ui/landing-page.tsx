import { Link } from '@tanstack/react-router'
import { Button } from '@/shared/ui/button'

const FEATURES = [
  {
    title: 'Auth & sessions',
    body: 'Better Auth with email + password, SSR-safe cookies.',
  },
  {
    title: 'Clean-architecture server',
    body: 'Domain → application → infrastructure → delivery slices.',
  },
  {
    title: 'Type-safe RPC',
    body: 'Server functions; zod contracts flow types end-to-end.',
  },
  {
    title: 'Themeable UI kit',
    body: 'CVA primitives + light/dark design tokens.',
  },
]

export default function LandingPage() {
  return (
    <main className="page-wrap px-4 py-12">
      <section className="island-shell rise-in rounded-2xl p-6 sm:p-10">
        <p className="island-kicker mb-2">TanStack Start boilerplate</p>
        <h1 className="display-title mb-4 text-4xl font-bold text-[var(--sea-ink)] sm:text-5xl">
          A full-stack starter you can ship on
        </h1>
        <p className="m-0 mb-8 max-w-2xl text-base text-[var(--sea-ink-soft)]">
          FSD on the client, clean architecture on the server, type-safe server
          functions, Better Auth, Drizzle, and TanStack Query — wired together.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to="/login">Get started</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/login">Sign in</Link>
          </Button>
        </div>
      </section>

      <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="feature-card rounded-2xl border border-[var(--line)] p-5"
          >
            <h3 className="mb-1 text-sm font-semibold text-[var(--sea-ink)]">
              {f.title}
            </h3>
            <p className="m-0 text-sm text-[var(--sea-ink-soft)]">{f.body}</p>
          </div>
        ))}
      </section>
    </main>
  )
}
