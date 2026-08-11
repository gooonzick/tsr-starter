---
name: tanstack-fsd-architecture
description: >-
  Enforces this project's full-stack architecture when writing or editing ANY
  code in this TanStack Start codebase: Feature-Sliced Design on the client and a
  lightweight functional clean architecture on the server, exposed through
  TanStack Start server functions, with Better Auth, Drizzle + Postgres, and
  TanStack Query. Use this skill whenever adding or modifying a feature, server
  function, route, database table, repository, auth flow, or any client/server
  module — even for small changes like a single endpoint, hook, or component —
  so that server/client boundaries, file-naming conventions, layer dependencies,
  and the single-source-of-truth type model stay correct. If a task touches code
  in `src/`, consult this skill first.
---

# TanStack Start + FSD + light clean architecture

This codebase pairs Feature-Sliced Design on the client with a thin, functional
clean architecture on the server, glued together by TanStack Start server
functions. Follow the rules below for every code change. They exist to keep one
guarantee intact: **server-only code never reaches the client, and business
logic never leaks into the delivery layer.**

## The one principle everything else serves

Every `createServerFn` is a **public, directly-callable HTTP RPC endpoint**. A
route's `beforeLoad` guard protects the page experience, but anyone can POST to
the server function directly. Therefore: **authorization and input validation
live inside the server function (middleware + validator), never only in a
route.** When in doubt about where a check belongs, it belongs in the server
function.

## Layer map (where code goes)

```
src/
  app/        FSD app layer: providers (QueryProvider), global wiring
  routes/     TanStack file routing — THIN. Wire a route to a page, nothing more.
  pages/      FSD pages: composition only
  widgets/    FSD widgets
  features/   FSD features: user scenarios. `api/` segment calls serverFns.
  entities/   FSD entities: types DERIVED from server zod schemas (not present in this template)
  shared/     FSD shared: ui-kit, lib, config

  server/                         Backend — vertical slices per bounded context
    shared/                       Cross-cutting: db, auth, middleware
    modules/<context>/
      domain/                     Pure rules + types. No framework, DB, or zod.
      application/                Use cases (factories) + ports (interfaces)
        ports/
      infrastructure/             Adapters (Drizzle repos). Implement ports.
      api/                        Delivery: zod schemas + serverFn adapters
```

Dependency direction is inward only: `api → application → domain`, and
`infrastructure → application` (implements its ports). Domain depends on nothing.
The `api` layer is the ONLY place that knows about TanStack Start.

## File-suffix conventions — these are enforced, not stylistic

Import Protection (a Vite plugin, on by default) denies cross-boundary imports by
file name. Name files correctly and the build catches leaks for you.

- `*.server.ts` — server-only. Denied in the client bundle. Use for: the Drizzle
  client, the `betterAuth` instance, repositories, anything touching secrets/DB.
- `*.functions.ts` — `createServerFn` wrappers. Safe to import anywhere; on the
  client the handler body compiles to an RPC stub.
- `*.ts` (no suffix) — client-safe: zod schemas, types, constants.

Trust **build-time** violations (definitive — checked after tree-shaking). Treat
**dev-mode** violations with suspicion — they can be false positives because
tree-shaking may be incomplete in dev.

Import-protection rules are defined once in `config/architecture-boundaries.mjs` and consumed by both `vite.config.ts` (build-time) and `eslint.config.js` (lint-time), so a violation fails `pnpm lint` as well as the build. The 3-layer boundary is enforced with `behavior: 'error'`:

- **Blocked specifiers** (server-only npm packages):
  `pg`, `drizzle-orm/**`, `better-auth`, `better-auth/adapters/**`,
  `better-auth/tanstack-start`, `node:fs`, `node:path`, `node:crypto`.
  Note: client-safe entrypoints like `better-auth/react` are NOT blocked.

- **Blocked inner-layer directory globs**:
  `src/server/**/application/**`, `src/server/**/infrastructure/**`,
  `src/server/**/domain/**`. The `api/` layer is intentionally EXEMPT so
  `*.functions.ts` (createServerFn) files stay client-importable. The compiler
  strips the handler body into an RPC stub, but import-protection scans source
  before that strip — blocking `api/` would false-positive on every
  server-function import.

- **`.server.` suffix** (framework default): any `*.server.*` file is
  automatically blocked from the client bundle.

Key architectural rule: **server functions MUST live under `api/`** — it is the
only client-reachable server layer. Use-cases, repositories, and domain logic
stay in the blocked inner layers and are never imported by client code directly.

## Conventions you must respect

- **Server singletons are lazy** — import `getDb()` / `getAuth()`, never a bare
  `db` / `auth`. Module-scope instantiation reads env at import time, which
  breaks tests and per-request env on edge runtimes.
- **User-facing errors** — domain/use-case errors the user must see are thrown as
  `new Error(userFacing('...'))` (`src/shared/lib/user-facing.ts`); the UI
  renders them with `caughtErrorMessage(err, fallback)`
  (`src/shared/lib/form-errors.ts`). Every unmarked error is masked behind the
  fallback, so driver/constraint internals never reach the user.
- **Layering is lint-enforced** — FSD downward-only imports and server
  inward-direction are checked by the `architecture/*` blocks in
  `eslint.config.js`.

## The single source of truth for types

Define each contract ONCE as a zod schema in
`src/shared/contracts/<domain>/<entity>.schemas.ts`, imported via
`@/shared/contracts/<domain>`. This location is intentionally **neutral**: it is
not under `src/server/` (which would block client imports) and not under
`src/features/` (which would block server imports) — so both sides can import
the schema as a runtime value. Derive every type from it with `z.infer`. Never
hand-write a duplicate interface on the client.

When the client needs only a type from server-adjacent code, use `import type` so
nothing from the server graph is pulled into the runtime bundle. Never re-export
a `.server` module and a client-safe schema from the same FSD `index.ts` barrel —
that is the classic way to accidentally drag server code into the client graph.

## Tooling & Scaffolding

Scaffold with generators instead of hand-creating files — they mirror the `todos` reference vertical exactly:

- `pnpm gen feature --name <kebab>` — FSD client slice.
- `pnpm gen server-fn --context <ctx> --entity <entity> --name <op> --type <query|mutation>` — **this is the inside-out recipe below, automated.**
- `pnpm gen route --path <path> --authed <bool>` — file-based route (+ page).
- `pnpm gen table --context <ctx> --name <table>` — Drizzle table + schema registration.

`todos` is the canonical structure these generators produce. After any change, run `pnpm verify` (eslint + typecheck + test).

## Recipe: adding a server-side capability

> _Automated by `pnpm gen server-fn` — run it first, then fill in the logic below._

> The reference vertical in this repo is **`todos`**
> (`src/server/modules/todos`, `src/features/todos`,
> `src/shared/contracts/todos`). Examples below use `deals` for illustration.

Build inside-out. Each step names the file to create.

1. **Domain** (`domain/<entity>.ts`) — pure types and invariants. No imports from
   frameworks, DB, or zod. Business rules (e.g. "price must be positive") live
   here as plain functions.

2. **Port** (`application/ports/<entity>-repository.port.ts`) — an interface the
   use case depends on. The application layer must not import Drizzle.

3. **Use case** (`application/<verb>-<entity>.usecase.ts`) — a factory that takes
   its dependencies and returns the operation. No DI container; just a function.

   ```ts
   export const makeCreateDeal =
     ({ repo, actor }: { repo: DealRepository; actor: { id: string } }) =>
     async (input: Input): Promise<Deal> => {
       assertDealIsValid({ ...input, ownerId: actor.id })
       return repo.save({ ...input, ownerId: actor.id })
     }
   ```

4. **Infrastructure** (`infrastructure/<entity>.repository.drizzle.server.ts`) —
   implement the port with Drizzle. `.server.ts` suffix. Map DB rows to domain
   types at this boundary (e.g. Postgres `numeric` → `number`).

5. **Schema** (`src/shared/contracts/<domain>/<entity>.schemas.ts`) — the zod
   contract. Neutral location, importable by both server and client. Import via
   `@/shared/contracts/<domain>`.

6. **Adapter** (`api/<entity>.functions.ts`) — the thin controller. Attach auth
   middleware, validate input, build deps from context, call the use case. NO
   business logic here.

   ```ts
   export const createDeal = createServerFn({ method: 'POST' })
     .middleware([authMiddleware])      // the security boundary
     .validator(createDealSchema)       // validation at the edge
     .handler(async ({ data, context }) => {
       const repo = makeDealRepository(context.db)
       return makeCreateDeal({ repo, actor: context.user })(data)
     })
   ```

The `authMiddleware` injects `{ db, user }` into `context` after verifying the
session. Use cases receive `db`/`user` as arguments — they never reach for them
globally. This keeps domain and application layers trivially unit-testable with a
fake repository.

## Recipe: consuming it on the client (FSD)

- Put the call in a **feature's `api/` segment**, wrapped in a TanStack Query
  hook. The serverFn is the contract; types flow across the network for free.

  ```ts
  export function useCreateDeal() {
    const qc = useQueryClient()
    return useMutation({
      mutationFn: (data: CreateDealInput) => createDeal({ data }),
      onSuccess: () => qc.invalidateQueries({ queryKey: ['deals'] }),
    })
  }
  ```

- Entities derive their types from the zod schema; do not redefine them.
- Keep `routes/` thin — a route wires to a page, it does not hold logic.
- Async server state belongs in TanStack Query, not ad-hoc `useEffect` fetching.

## Forms (TanStack Form)

Build every form with the shared factory in `src/shared/ui/form/` — TanStack
Form v1's `createFormHook` pattern, exposed as `useAppForm`/`withForm` plus the
bound field/form components (`TextField`, `SubmitButton`). Never hand-roll form
state with raw `useState`.

```tsx
const form = useAppForm({
  defaultValues: { title: '' },
  validators: { onSubmit: createTodoInput },   // reuse the zod contract
  onSubmit: async ({ value, formApi }) => { /* ... */ },
})
// <form.AppField name="title">{(field) => <field.TextField label="Title" />}</form.AppField>
// <form.AppForm><form.SubmitButton>Add</form.SubmitButton></form.AppForm>
```

Validate against the shared zod contracts in `src/shared/contracts/<domain>/` —
at the form level (`validators: { onSubmit: schema }`) or per field
(`validators: { onBlur: schema.shape.field }`). zod 4 implements Standard Schema,
so contracts pass directly as validators with no adapter.

There are **two contract-reuse modes**:

- **Client-only validation (auth).** Better Auth owns the auth HTTP endpoint, so
  the form calls the Better Auth client (`signIn.email` / `signUp.email`), not a
  `createServerFn`. The `auth` contract is therefore client-side validation only —
  no server function's `.validator(...)` consumes it; server-side enforcement
  lives inside Better Auth.
- **Shared client + server validation (todos).** `createTodoInput` is reused BOTH
  in the form AND in the todos server function's `.validator(...)`. This is the
  canonical full-stack single-source-of-truth case.

## Auth (Better Auth) specifics

- The `betterAuth` instance lives in `server/shared/auth/auth.server.ts`
  (server-only), configured with `drizzleAdapter(db, { provider: 'pg', schema })`
  and `tanstackStartCookies()` as the **last** plugin.
- The handler is mounted as a server route at `src/routes/api/auth/$.ts`
  (`GET`/`POST` → `auth.handler(request)`).
- On the client, use the `authClient` (`createAuthClient` from
  `better-auth/react`) — not `auth.api` directly — so cookies are handled.
- Guard pages in a `_protected` pathless layout via `beforeLoad` + the
  `getSession` serverFn, but remember: that guards the page, not the data. The
  real guard is `authMiddleware` inside each serverFn.

## Database (Drizzle + Postgres) specifics

- One Drizzle client in `server/shared/db/index.server.ts`, reached through the
  lazy `getDb()` singleton — never a bare `db` export.
- `schema.ts` re-exports the GENERATED `auth-schema.ts` and defines app tables
  beside it. Never edit `auth-schema.ts` by hand.
- Schema/migration flow: `@better-auth/cli generate` → `drizzle-kit generate` →
  `drizzle-kit migrate`. On the very first generate, temporarily drop `schema`
  from the drizzle adapter (chicken-and-egg), then add it back.

## Anti-patterns — reject these in review

- Business logic inside a `createServerFn` handler (it belongs in a use case).
- A use case importing Drizzle or `process.env` (it depends on ports + injected
  deps only).
- Reading `process.env` at module scope. It can be inlined into the client bundle
  AND is `undefined` on edge runtimes where env is injected per-request. Wrap
  secret reads in `createServerOnlyFn(() => process.env.X)`.
- Treating a route `loader` as server-only — loaders are **isomorphic** and run
  on both server and client. Call a serverFn from the loader instead.
- Relying on `beforeLoad` as the only authorization for data.
- Hand-written client types that duplicate a zod schema.
- A barrel `index.ts` that re-exports both `.server` code and client-safe schemas.
- Hand-rolling form state with raw `useState` instead of the shared `useAppForm` factory.

## Before finishing any change, verify

1. New server logic sits in `domain`/`application`, not in the serverFn handler.
2. Every secret/DB/auth touch is in a `*.server.ts` file.
3. Each authenticated serverFn has `authMiddleware`; each input has
   `.validator(<zodSchema>)`.
4. Client types derive from the zod contract via `z.infer`; type-only imports use
   `import type`.
5. The project builds — `vite build` surfaces definitive import-protection
   violations.