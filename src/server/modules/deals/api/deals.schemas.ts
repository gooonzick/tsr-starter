import { z } from 'zod'

// No `.server`/`.functions` suffix => client-safe. This is the SINGLE SOURCE OF
// TRUTH for the deals contract. Client FSD features derive their types from here
// via `z.infer` — no duplicated interfaces across client and server.

export const dealStageSchema = z.enum(['lead', 'negotiation', 'won', 'lost'])

export const dealSchema = z.object({
  id: z.string(),
  ownerId: z.string(),
  title: z.string(),
  amount: z.number(),
  stage: dealStageSchema,
  createdAt: z.date(),
})

export const createDealInput = z.object({
  title: z.string().min(1),
  amount: z.number().positive(),
  stage: dealStageSchema.default('lead'),
})

export const listDealsInput = z.void()

export type DealStage = z.infer<typeof dealStageSchema>
export type Deal = z.infer<typeof dealSchema>
export type CreateDealInput = z.infer<typeof createDealInput>
