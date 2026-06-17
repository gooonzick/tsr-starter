import type { Deal, NewDeal } from '../../domain/deal'

// The application layer depends on this abstraction, not on Drizzle.
// Infrastructure implements it; use-cases consume it via dependency injection.
export interface DealsRepository {
  list(ownerId: string): Promise<Deal[]>
  create(input: NewDeal): Promise<Deal>
}
