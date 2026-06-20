import * as React from 'react'
import { cn } from '@/shared/lib/utils'

function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn(
        'rounded border border-[var(--line)] bg-card text-card-foreground',
        className,
      )}
      {...props}
    />
  )
}

export { Card }
