---
description: Scaffold a server function + use-case + client query hook, then implement it.
argument-hint: <context> <entity> <operation> <query|mutation>
---

Scaffold a new server capability following the inside-out recipe.

1. Run: `pnpm gen server-fn --context $1 --entity $2 --name $3 --type $4`
2. Open the `tanstack-fsd-architecture` skill and follow its "inside-out recipe": fill the zod contract shape, the domain model, the use-case logic, the repository query, and the server-function authorization/validation.
3. If you added a table, run `pnpm db:generate`.
4. Run `pnpm verify` and fix anything it reports.

Reference vertical: `todos`. Do not hand-create files the generator produces.
