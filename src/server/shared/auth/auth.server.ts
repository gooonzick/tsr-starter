import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { createServerOnlyFn } from '@tanstack/react-start'
import { db, schema } from '../db/index.server'

// `.server.ts` => never bundled to the client.
//
// Secrets are read lazily inside `createServerOnlyFn` so `process.env` is never
// accessed at module-evaluation time.
const getAuthSecrets = createServerOnlyFn(() => ({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
}))

const { baseURL, secret } = getAuthSecrets()

export const auth = betterAuth({
  baseURL,
  secret,
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema,
  }),
  emailAndPassword: { enabled: true },
  // Add social providers here as needed.
  plugins: [
    tanstackStartCookies(), // MUST be the last plugin in the array
  ],
})
