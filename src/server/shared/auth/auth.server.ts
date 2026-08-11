import { createServerOnlyFn } from '@tanstack/react-start'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { getDb, schema } from '../db/index.server'

// `.server.ts` => never bundled to the client. Built lazily so `process.env`
// is not read at module-evaluation time.
function createAuth() {
  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(getDb(), {
      provider: 'pg',
      schema,
    }),
    emailAndPassword: { enabled: true },
    // Add social providers here as needed.
    plugins: [
      tanstackStartCookies(), // MUST be the last plugin in the array
    ],
  })
}

type Auth = ReturnType<typeof createAuth>
let auth: Auth | undefined

export const getAuth = createServerOnlyFn((): Auth => {
  auth ??= createAuth()
  return auth
})
