---
description: Scaffold a new FSD feature slice, then implement it.
argument-hint: <feature-name-kebab>
---

Scaffold a new feature slice following the FSD recipe.

1. Run: `pnpm gen feature --name $1`
2. Open the `tanstack-fsd-architecture` skill and implement the feature logic in the generated files (UI, model, api layers).
3. Run `pnpm verify` and fix anything it reports.

Reference vertical: `todos`. Do not hand-create files the generator produces.
