import { Tabs as TabsPrimitive } from 'radix-ui'
import { cn } from '@/shared/lib/utils'

interface TabsProps {
  value: string
  onValueChange: (value: string) => void
  options: Array<{ value: string; label: string }>
  className?: string
}

function Tabs({ value, onValueChange, options, className }: TabsProps) {
  return (
    <TabsPrimitive.Root value={value} onValueChange={onValueChange}>
      <TabsPrimitive.List
        data-slot="tabs-list"
        className={cn(
          'inline-flex h-9 items-center gap-1 rounded border border-[var(--line)] bg-[var(--surface)] p-1 text-[var(--text-dim)]',
          className,
        )}
      >
        {options.map((opt) => (
          <TabsPrimitive.Trigger
            key={opt.value}
            value={opt.value}
            data-slot="tabs-trigger"
            className={cn(
              'inline-flex h-7 items-center justify-center rounded-sm px-3 text-sm font-medium transition-all cursor-pointer',
              'data-[state=active]:bg-[var(--surface-2)] data-[state=active]:text-foreground data-[state=active]:shadow-none data-[state=active]:border-b data-[state=active]:border-[var(--brand)]',
              'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
            )}
          >
            {opt.label}
          </TabsPrimitive.Trigger>
        ))}
      </TabsPrimitive.List>
    </TabsPrimitive.Root>
  )
}

export { Tabs }
