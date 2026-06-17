// Pure domain. No framework, no DB, no zod. Just rules + types.
//
// This is the innermost layer: nothing here knows about HTTP, Drizzle, or React.
// Dependencies point inward — every other layer may import from `domain`, but
// `domain` imports from nobody.

export type DealStage = 'lead' | 'negotiation' | 'won' | 'lost'

export interface Deal {
  id: string
  ownerId: string
  title: string
  amount: number
  stage: DealStage
  createdAt: Date
}

export interface NewDeal {
  ownerId: string
  title: string
  amount: number
  stage: DealStage
}

export class InvalidDealError extends Error {}

// A tiny invariant to show where business rules live.
export function assertDealIsValid(deal: NewDeal): void {
  if (deal.title.trim().length === 0) {
    throw new InvalidDealError('title is required')
  }
  if (deal.amount <= 0) {
    throw new InvalidDealError('amount must be positive')
  }
}
