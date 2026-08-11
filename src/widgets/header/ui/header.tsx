import { Link } from '@tanstack/react-router'
import { HeaderUser } from '@/features/auth'
import { ThemeToggle } from '@/features/theme'
import { authClient } from '@/shared/api/auth-client'

export default function Header() {
  const { data: session, isPending } = authClient.useSession()
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--line)] bg-[var(--bg-base)]/80 px-4 backdrop-blur">
      <nav className="page-wrap flex flex-wrap items-center gap-x-4 gap-y-2 py-3 sm:py-4">
        <div className="flex-shrink-0">
          <Link
            to="/"
            className="inline-flex items-center gap-0.5 font-mono text-base font-semibold tracking-tight text-[var(--text)] no-underline"
          >
            <span>tsr</span>
            <span className="text-[var(--brand)]">▍</span>
          </Link>
        </div>

        <div className="order-3 flex w-full flex-wrap items-center gap-x-4 gap-y-1 pb-1 text-sm sm:order-none sm:w-auto sm:flex-nowrap sm:pb-0">
          {isPending ? (
            <div className="h-4 w-24 animate-pulse rounded bg-[var(--surface-2)]" />
          ) : session?.user ? (
            <>
              <Link
                to="/dashboard"
                className="text-sm text-[var(--text-dim)] no-underline transition-colors hover:text-[var(--text)]"
                activeProps={{
                  className: 'text-sm text-[var(--brand)] no-underline',
                }}
              >
                Dashboard
              </Link>
              <Link
                to="/todos"
                className="text-sm text-[var(--text-dim)] no-underline transition-colors hover:text-[var(--text)]"
                activeProps={{
                  className: 'text-sm text-[var(--brand)] no-underline',
                }}
              >
                Todos
              </Link>
            </>
          ) : null}
          <a
            href="https://tanstack.com/start/latest/docs/framework/react/overview"
            className="text-sm text-[var(--text-dim)] no-underline transition-colors hover:text-[var(--text)]"
            target="_blank"
            rel="noreferrer"
          >
            Docs
          </a>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <HeaderUser />
          <ThemeToggle />
        </div>
      </nav>
    </header>
  )
}
