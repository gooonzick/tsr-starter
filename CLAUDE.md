# Project Guide for AI Agents

TanStack Start app: **Feature-Sliced Design** on the client, **lightweight clean architecture** on the server, exposed via `createServerFn`. Better Auth, Drizzle/Postgres, TanStack Query.

## Before you touch `src/`

**Load the `tanstack-fsd-architecture` skill first.** It is the single source of truth for layers, naming, import boundaries, and recipes. This file is only a router — it does not restate those rules.

File-suffix cues for which rules apply:

- `*.server.ts` — server-only (Drizzle, Better Auth, secrets); never client-imported.
- `*.functions.ts` — `createServerFn` wrappers; client-safe RPC stubs.
- `*.ts` — client-safe (zod schemas, types, constants).

## Scaffold, don't hand-write boilerplate

Use the generators (deterministic, mirror the `todos` reference vertical):

- `pnpm gen feature --name <kebab>`
- `pnpm gen server-fn --context <ctx> --entity <entity> --name <op> --type <query|mutation>`
- `pnpm gen route --path <path> --authed <true|false>`
- `pnpm gen table --context <ctx> --name <table>`

Slash-command equivalents: `/new-feature`, `/new-server-fn`, `/new-route`, `/new-table`.

## Conventions you must respect

- **`todos` is the reference vertical** — when unsure, mirror it.
- Define every contract once as a zod schema in `src/shared/contracts/<domain>/` (single source of truth for types; derive types with `z.infer`).
- **Server singletons are lazy** — import `getDb()` / `getAuth()`, never a bare `db` / `auth`.
- **User-facing errors** — domain/use-case errors the user must see are thrown as `new Error(userFacing('...'))` (`src/shared/lib/user-facing.ts`); the UI renders them with `caughtErrorMessage(err, fallback)` (`src/shared/lib/form-errors.ts`). Every unmarked error is masked behind the fallback.
- **Layering is lint-enforced** — FSD downward-only imports and server inward-direction are checked by the `architecture/*` blocks in `eslint.config.js`.
- Architecture boundaries are enforced by ESLint + Vite from `config/architecture-boundaries.mjs`.

## Before claiming done

Run **`pnpm verify`** (eslint + typecheck + test). It must pass.
