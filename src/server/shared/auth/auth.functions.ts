import { createServerFn } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { getAuth } from './auth.server'

// Thin RPC wrapper around Better Auth's session lookup.
// Safe to import from client code — the body is compiled to an RPC stub there.
//
// NOTE: this installed Start version exposes `getRequest()` (the historical
// `getWebRequest` was renamed). It takes no args and returns a `Request`.
export const getSession = createServerFn({ method: 'GET' }).handler(
  async () => {
    const request = getRequest()
    const session = await getAuth().api.getSession({ headers: request.headers })
    return session // { user, session } | null
  },
)
