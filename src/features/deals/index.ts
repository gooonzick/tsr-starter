// Public API of the deals feature. Consumers import from here, not from
// internal `api/`/`ui/` segments.
export { DealsList } from './ui/deals-list'
export { CreateDealForm } from './ui/create-deal-form'
export {
  dealsQueryOptions,
  useDeals,
  useCreateDeal,
} from './api/deals.queries'
