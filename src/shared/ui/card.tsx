import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/utils'

function Card({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn(
        'rounded border border-line bg-card text-card-foreground',
        className,
      )}
      {...props}
    />
  )
}

export { Card }
