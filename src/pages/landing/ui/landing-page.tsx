import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '@/shared/ui/button'

const INSTALL_CMD = 'npx degit your-org/tsr-boilerplate my-app'

const PIPELINE = [
  { label: 'postgres', sub: 'todos table' },
  { label: 'drizzle', sub: 'schema' },
  { label: 'server fn', sub: 'getTodos()' },
  { label: 'useQuery', sub: 'Todo[]' },
  { label: '<TodoList/>', sub: 'ui' },
]

const STACK = [
  {
    name: 'TanStack Start',
    role: 'Full-stack React framework',
    version: '1.x',
  },
  { name: 'TanStack Router', role: 'Type-safe file routing', version: '1.x' },
  { name: 'TanStack Query', role: 'Server-state cache', version: '5.x' },
  { name: 'Better Auth', role: 'Sessions and providers', version: 'latest' },
  { name: 'Drizzle ORM', role: 'Typed SQL, migrations', version: 'latest' },
  { name: 'Postgres', role: 'Relational store', version: '16' },
  { name: 'Tailwind CSS', role: 'Utility styling', version: '4.1' },
  { name: 'Vitest', role: 'Unit and component tests', version: 'latest' },
]

function InstallPill() {
  const [copied, setCopied] = useState(false)

  function copy() {
    navigator.clipboard
      .writeText(`$ ${INSTALL_CMD}`)
      .then(() => {
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => {
        // clipboard unavailable; ignore
      })
  }

  return (
    <div className="inline-flex max-w-full items-center gap-3 rounded border border-[var(--line)] bg-[var(--surface)] py-2 pr-2 pl-3 font-mono text-sm">
      <span className="select-none text-[var(--text-faint)]">$</span>
      <code className="overflow-x-auto whitespace-nowrap border-0 bg-transparent p-0 text-[var(--text-dim)]">
        {INSTALL_CMD}
      </code>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Copied install command' : 'Copy install command'}
        className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded border border-[var(--line-strong)] bg-transparent px-2 text-xs text-[var(--text-dim)] transition-colors hover:bg-[var(--surface-2)] hover:text-[var(--text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)]"
      >
        {copied ? (
          <>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--brand)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span className="text-[var(--brand)]">copied</span>
          </>
        ) : (
          <>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            <span>copy</span>
          </>
        )}
      </button>
    </div>
  )
}

function PipelineCell({ label, sub }: { label: string; sub: string }) {
  return (
    <div className="flex flex-col gap-1 rounded border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-center sm:px-3">
      <span className="font-mono text-sm text-[var(--text)]">{label}</span>
      <span className="font-mono text-xs text-[var(--text-dim)]">{sub}</span>
    </div>
  )
}

// Amber segment flows along the 1px connector via the `flow` keyframes
// (background-position 0% -> 200%). Static amber line under reduced motion.
function Connector({ orientation }: { orientation: 'h' | 'v' }) {
  const isH = orientation === 'h'
  return (
    <div
      aria-hidden="true"
      className={
        isH
          ? 'relative hidden h-px flex-1 self-center overflow-hidden bg-[var(--line)] motion-reduce:bg-[var(--brand-line)] sm:block'
          : 'relative my-1 h-6 w-px self-center overflow-hidden bg-[var(--line)] motion-reduce:bg-[var(--brand-line)] sm:hidden'
      }
    >
      {/* The `flow` keyframe moves background-position on the X axis only.
          For the vertical connector we rotate the inner track 90deg so the
          same left->right travel reads as top->bottom. Under reduced motion
          the animated segment is hidden and the track itself shows a static
          amber line (motion-reduce:bg above). */}
      <div
        className={
          isH
            ? 'absolute inset-0 motion-reduce:hidden motion-safe:animate-[flow_3s_linear_infinite]'
            : 'absolute top-1/2 left-1/2 h-px w-6 origin-center -translate-x-1/2 -translate-y-1/2 rotate-90 motion-reduce:hidden motion-safe:animate-[flow_3s_linear_infinite]'
        }
        style={{
          backgroundImage:
            'linear-gradient(90deg, transparent 0%, transparent 40%, var(--brand) 50%, transparent 60%, transparent 100%)',
          backgroundSize: '200% 100%',
        }}
      />
    </div>
  )
}

export default function LandingPage() {
  return (
    <main className="page-wrap px-4 py-16 sm:py-24">
      {/* 5.1 Hero */}
      <section className="flex flex-col items-start">
        <p
          className="mono-eyebrow animate-rise mb-4"
          style={{ animationDelay: '0ms' }}
        >
          // full-stack starter
        </p>
        <h1
          className="display-title animate-rise mb-5 max-w-3xl text-4xl leading-[1.08] text-[var(--text)] sm:text-6xl"
          style={{ animationDelay: '80ms' }}
        >
          Ship full-stack React,{' '}
          <span className="text-[var(--brand)]">fully typed.</span>
        </h1>
        <p
          className="animate-rise mb-8 max-w-[60ch] text-base text-[var(--text-dim)] sm:text-lg"
          style={{ animationDelay: '160ms' }}
        >
          TanStack Start, Better Auth, Drizzle, and Postgres — wired end to end
          with a single type model from the database to the DOM.
        </p>
        <div
          className="animate-rise mb-6 flex flex-wrap items-center gap-3"
          style={{ animationDelay: '240ms' }}
        >
          <Button nativeButton={false} render={<Link to="/login" />} size="lg">
            Get started
          </Button>
          <Button
            nativeButton={false}
            render={
              <a
                href="https://github.com/your-org/tsr-boilerplate"
                target="_blank"
                rel="noreferrer"
              />
            }
            size="lg"
            variant="outline"
          >
            View on GitHub
          </Button>
        </div>
        <div className="animate-rise" style={{ animationDelay: '320ms' }}>
          <InstallPill />
        </div>
      </section>

      {/* 5.2 Signature — the Type Pipeline */}
      <section className="mt-20 sm:mt-28">
        <p className="mono-eyebrow mb-5">// one type, end to end</p>
        <div className="flex flex-col sm:flex-row sm:items-stretch">
          {PIPELINE.map((cell, i) => (
            <div
              key={cell.label}
              className="contents sm:flex sm:flex-1 sm:items-stretch"
            >
              <div className="sm:flex-1">
                <PipelineCell label={cell.label} sub={cell.sub} />
              </div>
              {i < PIPELINE.length - 1 && (
                <>
                  <Connector orientation="h" />
                  <Connector orientation="v" />
                </>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 5.3 The stack */}
      <section className="mt-20 sm:mt-28">
        <p className="mono-eyebrow mb-5">// the stack</p>
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded border border-[var(--line)] bg-[var(--line)] lg:grid-cols-4">
          {STACK.map((item) => (
            <div
              key={item.name}
              className="flex flex-col gap-1.5 bg-[var(--surface)] p-5"
            >
              <h3 className="display-title text-sm text-[var(--text)]">
                {item.name}
              </h3>
              <p className="flex-1 text-sm text-[var(--text-dim)]">
                {item.role}
              </p>
              <span className="font-mono text-xs text-[var(--text-faint)]">
                {item.version}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 5.4 Closing CTA band */}
      <section className="mt-20 sm:mt-28">
        <div className="flex flex-col items-start gap-5 rounded border border-[var(--line)] bg-[var(--surface)] p-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="display-title text-2xl text-[var(--text)]">
            Clone it. Type-check it. Ship it.
          </p>
          <Button nativeButton={false} render={<Link to="/login" />} size="lg">
            Get started
          </Button>
        </div>
      </section>
    </main>
  )
}
