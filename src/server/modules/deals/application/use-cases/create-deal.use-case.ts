import { assertDealIsValid, type Deal, type DealStage } from '../../domain/deal'
import type { DealsRepository } from '../ports/deals-repository.port'

interface Deps {
  repo: DealsRepository
  actor: { id: string }
}

interface Input {
  title: string
  amount: number
  stage: DealStage
}

// Ownership is assigned from the authenticated actor — never trusted from input.
export const makeCreateDeal =
  ({ repo, actor }: Deps) =>
  async (input: Input): Promise<Deal> => {
    const newDeal = { ...input, ownerId: actor.id }
    assertDealIsValid(newDeal)
    return repo.create(newDeal)
  }
