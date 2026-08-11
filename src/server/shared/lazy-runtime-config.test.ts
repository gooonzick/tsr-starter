import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

// The server tree must be importable with no runtime configuration present.
// Secrets are read inside the accessor, never at module evaluation, so an
// import can never open a connection or throw.
describe('lazy server runtime configuration', () => {
  it('imports db + auth without reading DATABASE_URL or auth secrets', async () => {
    vi.stubEnv('DATABASE_URL', '')
    vi.stubEnv('BETTER_AUTH_SECRET', '')
    vi.stubEnv('BETTER_AUTH_URL', '')

    const [database, auth] = await Promise.all([
      import('./db/index.server'),
      import('./auth/auth.server'),
    ])

    expect(database.getDb).toBeTypeOf('function')
    expect(auth.getAuth).toBeTypeOf('function')
  })

  it('throws only when getDb() is actually called without DATABASE_URL', async () => {
    vi.stubEnv('DATABASE_URL', '')
    const database = await import('./db/index.server')
    expect(() => database.getDb()).toThrow('DATABASE_URL is not set')
  })
})
