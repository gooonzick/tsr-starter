import { createServerOnlyFn } from '@tanstack/react-start'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

// `.server.ts` suffix => import-protection denies this in the client bundle.
//
// The pool is built LAZILY, on first `getDb()` call — never at module
// evaluation. That keeps `process.env` untouched at import time, so unit tests
// and build-time module-graph walks can import the server tree without a
// database.
function createDatabase() {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error('DATABASE_URL is not set')
  }

  const pool = new Pool({ connectionString })
  return drizzle(pool, { schema })
}

export type DB = ReturnType<typeof createDatabase>

let database: DB | undefined

export const getDb = createServerOnlyFn(() => {
  database ??= createDatabase()
  return database
})

export { schema }
