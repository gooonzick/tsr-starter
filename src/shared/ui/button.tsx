import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'

import { cn } from '@/shared/lib/utils'

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded text-sm font-medium transition-[color,background-color,border-color,box-shadow,transform] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive cursor-pointer",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground font-medium hover:bg-brand-strong',
        destructive:
          'bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40',
        outline: 'border border-line-strong bg-transparent hover:bg-surface-2',
        secondary:
          'border border-line-strong bg-transparent text-foreground hover:bg-surface-2',
        ghost: 'bg-transparent hover:bg-surface-2',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-11 px-4 py-2 has-[>svg]:px-3 sm:h-9',
        sm: 'h-8 rounded gap-1.5 px-3 has-[>svg]:px-2.5',
        lg: 'h-11 rounded px-6 has-[>svg]:px-4 sm:h-10',
        icon: 'size-11 sm:size-9',
        touch:
          'h-11 min-w-11 rounded gap-2 px-5 has-[>svg]:px-4 text-sm font-semibold',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant = 'default',
  size = 'default',
  // Default to type="button" so a non-submit Button inside a <form>
  // (Cancel/Reset) doesn't trigger native submission. Explicit type props
  // (e.g. SubmitButton's type="submit") override the default. When composing
  // onto a non-button host (Link/anchor) via `render`, pass
  // nativeButton={false} so we do not force type="button" onto the host.
  type,
  nativeButton,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  const resolvedType = type ?? (nativeButton === false ? undefined : 'button')

  return (
    <ButtonPrimitive
      data-slot="button"
      type={resolvedType}
      nativeButton={nativeButton}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
