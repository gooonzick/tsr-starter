import { eq, desc } from 'drizzle-orm'
import type { DB } from '@/server/shared/db/index.server'
import { deals } from './deals.table'
import type { DealsRepository } from '../application/ports/deals-repository.port'
import type { Deal, DealStage, NewDeal } from '../domain/deal'

// `.server.ts` => denied in the client bundle by import protection.
// This is the concrete adapter that implements the repository port using Drizzle.
export function makeDealsRepository(db: DB): DealsRepository {
  return {
    async list(ownerId: string): Promise<Deal[]> {
      const rows = await db
        .select()
        .from(deals)
        .where(eq(deals.ownerId, ownerId))
        .orderBy(desc(deals.createdAt))
      return rows.map(toDomain)
    },

    async create(input: NewDeal): Promise<Deal> {
      const [row] = await db
        .insert(deals)
        .values({ ...input, amount: String(input.amount) })
        .returning()
      return toDomain(row)
    },
  }
}

// numeric() comes back as string from postgres — map at the boundary.
function toDomain(row: typeof deals.$inferSelect): Deal {
  return {
    ...row,
    amount: Number(row.amount),
    stage: row.stage as DealStage,
  }
}
