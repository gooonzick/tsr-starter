import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { useCreateDeal } from '../api/deals.queries'
// Type derived from the zod contract — no client-side redeclaration.
import type { DealStage } from '@/server/modules/deals/api/deals.schemas'

const STAGES: DealStage[] = ['lead', 'negotiation', 'won', 'lost']

export function CreateDealForm() {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [stage, setStage] = useState<DealStage>('lead')
  const createDeal = useCreateDeal()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    createDeal.mutate(
      { title, amount: Number(amount), stage },
      {
        onSuccess: () => {
          setTitle('')
          setAmount('')
          setStage('lead')
        },
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
      <div className="grid gap-1.5">
        <Label htmlFor="deal-title">Title</Label>
        <Input
          id="deal-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Acme Corp renewal"
          required
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="deal-amount">Amount (USD)</Label>
        <Input
          id="deal-amount"
          type="number"
          min="1"
          step="1"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="50000"
          required
        />
      </div>

      <div className="grid gap-1.5">
        <Label htmlFor="deal-stage">Stage</Label>
        <select
          id="deal-stage"
          value={stage}
          onChange={(e) => setStage(e.target.value as DealStage)}
          className="border-input bg-transparent flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]"
        >
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <Button type="submit" disabled={createDeal.isPending}>
        {createDeal.isPending ? 'Adding…' : 'Add deal'}
      </Button>

      {createDeal.isError ? (
        <p className="text-sm text-destructive sm:col-span-full">
          {createDeal.error.message}
        </p>
      ) : null}
    </form>
  )
}
