import type { ReactNode } from 'react'
import { useFormContext } from './form-context'
import { Button } from '@/shared/ui/button'

export function SubmitButton({ children }: { children: ReactNode }) {
  const form = useFormContext()
  return (
    <form.Subscribe
      selector={(s) => ({
        canSubmit: s.canSubmit,
        isSubmitting: s.isSubmitting,
      })}
    >
      {({ canSubmit, isSubmitting }) => (
        <Button type="submit" disabled={!canSubmit || isSubmitting}>
          {isSubmitting ? 'Please wait…' : children}
        </Button>
      )}
    </form.Subscribe>
  )
}
