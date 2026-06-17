import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { createServerOnlyFn } from '@tanstack/react-start'
import * as schema from './schema'

// `.server.ts` suffix => import-protection denies this in the client bundle.
//
// Secrets are read lazily inside `createServerOnlyFn` so that `process.env` is
// never touched at module-evaluation time (and never reaches the client).
const getConnectionString = createServerOnlyFn(() => {
  const url = process.env.DATABASE_URL
  if (!url) {
    throw new Error('DATABASE_URL is not set')
  }
  return url
})

const pool = new Pool({ connectionString: getConnectionString() })

export const db = drizzle(pool, { schema })
export type DB = typeof db

export { schema }
