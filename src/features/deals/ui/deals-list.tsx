import { useDeals } from '../api/deals.queries'
// Types are derived from the zod contract — a single source of truth.
import type { Deal } from '@/server/modules/deals/api/deals.schemas'

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export function DealsList() {
  const { data, isPending, isError, error } = useDeals()

  if (isPending) {
    return <p className="text-sm text-[var(--sea-ink-soft)]">Loading deals…</p>
  }

  if (isError) {
    return (
      <p className="text-sm text-destructive">
        Failed to load deals: {error.message}
      </p>
    )
  }

  if (data.length === 0) {
    return (
      <p className="text-sm text-[var(--sea-ink-soft)]">
        No deals yet — create your first one above.
      </p>
    )
  }

  return (
    <ul className="m-0 grid list-none gap-2 p-0">
      {data.map((deal: Deal) => (
        <li
          key={deal.id}
          className="flex items-center justify-between rounded-lg border border-input bg-background px-4 py-3"
        >
          <span className="font-medium text-[var(--sea-ink)]">
            {deal.title}
          </span>
          <span className="flex items-center gap-3 text-sm text-[var(--sea-ink-soft)]">
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
              {deal.stage}
            </span>
            {currency.format(deal.amount)}
          </span>
        </li>
      ))}
    </ul>
  )
}
