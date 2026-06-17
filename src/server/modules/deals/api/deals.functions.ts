import { createServerFn } from '@tanstack/react-start'
import { authMiddleware } from '@/server/shared/middleware/auth.middleware'
import { makeDealsRepository } from '../infrastructure/deals-repository.drizzle.server'
import { makeCreateDeal } from '../application/use-cases/create-deal.use-case'
import { makeListDeals } from '../application/use-cases/list-deals.use-case'
import { createDealInput } from './deals.schemas'

// The serverFn is the delivery layer (a controller). It is THIN: enforce auth
// (via middleware) -> validate input -> build deps from the middleware context
// -> call the use-case. No business logic lives here.
//
// Authorization + ownership: `authMiddleware` injects `{ user, db }`; we pass
// `context.user` as the actor so ownership is derived from the session, never
// from client input.

export const listDeals = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const repo = makeDealsRepository(context.db)
    return makeListDeals({ repo, actor: context.user })()
  })

export const createDeal = createServerFn({ method: 'POST' })
  .middleware([authMiddleware])
  .validator(createDealInput)
  .handler(async ({ data, context }) => {
    const repo = makeDealsRepository(context.db)
    return makeCreateDeal({ repo, actor: context.user })(data)
  })
