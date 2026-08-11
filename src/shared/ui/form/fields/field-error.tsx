export function errorMessage(err: unknown): string {
  if (typeof err === 'string') return err
  if (err && typeof err === 'object' && 'message' in err) {
    return String((err as Record<string, unknown>)['message'])
  }
  return 'Invalid value'
}

export function fieldErrorId(name: string): string {
  return `${name}-error`
}

export function FieldError({
  name,
  errors,
  show,
}: {
  name: string
  errors: unknown[]
  show: boolean
}) {
  if (!show || errors.length === 0) return null
  return (
    <p
      id={fieldErrorId(name)}
      role="alert"
      className="text-sm text-destructive"
    >
      {errorMessage(errors[0])}
    </p>
  )
}
