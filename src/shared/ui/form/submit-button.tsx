import type { ReactNode } from 'react'
import { useFormContext } from './form-context'
import { Button } from '@/shared/ui/button'

export function SubmitButton({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const form = useFormContext()
  return (
    <form.Subscribe
      selector={(s) => ({
        canSubmit: s.canSubmit,
        isSubmitting: s.isSubmitting,
      })}
    >
      {({ canSubmit, isSubmitting }) => (
        <Button
          type="submit"
          className={className}
          disabled={!canSubmit || isSubmitting}
        >
          {isSubmitting ? 'Please wait…' : children}
        </Button>
      )}
    </form.Subscribe>
  )
}
