---
description: Scaffold a new TanStack Router route file, then implement it.
argument-hint: <route-path> <true|false>
---

Scaffold a new route following the project routing conventions.

1. Run: `pnpm gen route --path $1 --authed $2`
2. Run: `pnpm generate-routes` to regenerate the route tree.
3. Open the `tanstack-fsd-architecture` skill and implement the route's loader, component, and any data-fetching wiring.
4. Run `pnpm verify` and fix anything it reports.

Reference vertical: `todos`. Do not hand-create files the generator produces.
