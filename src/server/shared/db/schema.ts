// Aggregates every table for Drizzle + Better Auth.
//
// Better Auth tables live in `auth-schema.ts` (regenerate with `pnpm auth:generate`).
export * from './auth-schema'

// Module-owned tables are defined inside their module's `infrastructure/` and
// re-exported here so Drizzle (migrations) and the shared `db` client see them.
export { deals } from '@/server/modules/deals/infrastructure/deals.table'
export { todos } from '@/server/modules/todos/infrastructure/todos.table'
