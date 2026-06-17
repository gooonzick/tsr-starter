import type { Deal } from '../../domain/deal'
import type { DealsRepository } from '../ports/deals-repository.port'

interface Deps {
  repo: DealsRepository
  actor: { id: string }
}

// Lightweight functional "clean architecture": deps in, behaviour out.
// No DI container — just a factory. Trivially unit-testable with a fake repo.
export const makeListDeals =
  ({ repo, actor }: Deps) =>
  async (): Promise<Deal[]> => {
    return repo.list(actor.id)
  }
