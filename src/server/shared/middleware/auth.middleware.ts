import { createMiddleware } from '@tanstack/react-start'
import { getRequest } from '@tanstack/react-start/server'
import { getAuth } from '../auth/auth.server'
import { getDb } from '../db/index.server'

// This is THE security boundary. Every serverFn is a public HTTP endpoint, so
// auth is enforced here — not in a route's beforeLoad. Attach this middleware
// to any serverFn that requires an authenticated actor.
//
// NOTE: this installed Start version exposes `getRequest()` (the historical
// `getWebRequest` was renamed).
export const authMiddleware = createMiddleware({ type: 'function' }).server(
  async ({ next }) => {
    const request = getRequest()
    const session = await getAuth().api.getSession({ headers: request.headers })

    if (!session?.user) {
      throw new Error('UNAUTHORIZED')
    }

    return next({
      context: {
        db: getDb(),
        user: session.user,
      },
    })
  },
)
