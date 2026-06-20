export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-20 border-t border-[var(--line)] px-4 py-8 text-[var(--text-faint)]">
      <div className="page-wrap flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
        <p className="mono-eyebrow m-0">tsr-boilerplate · © {year}</p>
        <div className="flex items-center gap-4 font-mono text-sm">
          <a
            href="https://tanstack.com/start/latest/docs/framework/react/overview"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--text-faint)] no-underline transition-colors hover:text-[var(--text-dim)]"
          >
            docs
          </a>
          <a
            href="https://github.com/TanStack"
            target="_blank"
            rel="noreferrer"
            className="text-[var(--text-faint)] no-underline transition-colors hover:text-[var(--text-dim)]"
          >
            github
          </a>
        </div>
      </div>
    </footer>
  )
}
