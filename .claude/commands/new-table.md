---
description: Scaffold a Drizzle table schema file, then implement it.
argument-hint: <context> <table-name>
---

Scaffold a new database table following the project schema conventions.

1. Run: `pnpm gen table --context $1 --name $2`
2. Run: `pnpm db:generate` to create the Drizzle migration.
3. Open the `tanstack-fsd-architecture` skill and fill in the column definitions, indexes, and relations for the generated schema file.
4. Run `pnpm verify` and fix anything it reports.

Reference vertical: `todos`. Do not hand-create files the generator produces.
