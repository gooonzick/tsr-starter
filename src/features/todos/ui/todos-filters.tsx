import { useEffect, useState } from 'react'
import { Input } from '@/shared/ui/input'
import { Tabs } from '@/shared/ui/tabs'
import { TODO_STATUSES } from '@/shared/contracts/todos'
import type { TodoStatus } from '@/shared/contracts/todos'

interface TodosFiltersProps {
  status: TodoStatus
  search: string
  onStatusChange: (status: TodoStatus) => void
  onSearchChange: (search: string) => void
}

export function TodosFilters({
  status,
  search,
  onStatusChange,
  onSearchChange,
}: TodosFiltersProps) {
  const [localSearch, setLocalSearch] = useState(search)

  // Debounce: only push to the query 250ms after typing stops.
  useEffect(() => {
    const id = setTimeout(() => onSearchChange(localSearch), 250)
    return () => clearTimeout(id)
  }, [localSearch, onSearchChange])

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Tabs
        value={status}
        onValueChange={(v) => onStatusChange(v as TodoStatus)}
        options={TODO_STATUSES.map((s) => ({
          value: s,
          label: s[0].toUpperCase() + s.slice(1),
        }))}
      />
      <Input
        type="search"
        value={localSearch}
        onChange={(e) => setLocalSearch(e.target.value)}
        placeholder="Search todos…"
        className="sm:max-w-xs"
      />
    </div>
  )
}
