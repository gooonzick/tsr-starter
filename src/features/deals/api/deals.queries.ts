import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { createDeal, listDeals } from '@/server/modules/deals/api/deals.functions'
// Types only — `import type` keeps the server graph out of the client bundle.
import type { CreateDealInput } from '@/server/modules/deals/api/deals.schemas'

const dealsKey = ['deals'] as const

// Shared query config: usable in route loaders (`queryClient.ensureQueryData`)
// and in components via `useDeals`. The serverFn is the contract, so types flow
// end-to-end across the network boundary for free.
export function dealsQueryOptions() {
  return queryOptions({
    queryKey: dealsKey,
    queryFn: () => listDeals(),
  })
}

export function useDeals() {
  return useQuery(dealsQueryOptions())
}

export function useCreateDeal() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateDealInput) => createDeal({ data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: dealsKey }),
  })
}
