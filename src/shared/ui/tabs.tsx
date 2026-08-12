import { Tabs as TabsPrimitive } from '@base-ui/react/tabs'
import { cn } from '@/shared/lib/utils'

interface TabsProps {
  value: string
  onValueChange: (value: string) => void
  options: Array<{ value: string; label: string }>
  className?: string
}

function Tabs({ value, onValueChange, options, className }: TabsProps) {
  return (
    <TabsPrimitive.Root
      value={value}
      onValueChange={(next) => {
        // Base UI may pass non-string tab values; our compact API is string-only.
        if (typeof next === 'string') onValueChange(next)
      }}
    >
      <TabsPrimitive.List
        data-slot="tabs-list"
        // Preserve automatic activation: arrow focus changes value.
        activateOnFocus
        className={cn(
          'inline-flex h-9 items-center gap-1 rounded border border-line bg-surface p-1 text-dim',
          className,
        )}
      >
        {options.map((opt) => (
          <TabsPrimitive.Tab
            key={opt.value}
            value={opt.value}
            data-slot="tabs-trigger"
            className={cn(
              'inline-flex h-7 items-center justify-center rounded-sm px-3 text-sm font-medium transition-all cursor-pointer',
              // Base UI marks the selected tab with data-active.
              'data-active:bg-surface-2 data-active:text-foreground data-active:shadow-none data-active:border-b data-active:border-brand',
              'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
            )}
          >
            {opt.label}
          </TabsPrimitive.Tab>
        ))}
      </TabsPrimitive.List>
    </TabsPrimitive.Root>
  )
}

export { Tabs }
