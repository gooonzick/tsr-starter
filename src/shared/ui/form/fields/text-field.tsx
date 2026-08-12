import { useFieldContext } from '../form-context'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'

type TextFieldProps = {
  label: string
  type?: 'text' | 'email' | 'password'
  placeholder?: string
}

function errorMessage(err: unknown): string {
  if (typeof err === 'string') return err
  if (err && typeof err === 'object' && 'message' in err) {
    return String((err as Record<string, unknown>)['message'])
  }
  return 'Invalid value'
}

export function TextField({
  label,
  type = 'text',
  placeholder,
}: TextFieldProps) {
  const field = useFieldContext<string>()
  const { errors, isTouched, isBlurred } = field.state.meta
  const showError = (isTouched || isBlurred) && errors.length > 0

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={field.name} className="mono-eyebrow">
        {label}
      </Label>
      <Input
        id={field.name}
        name={field.name}
        type={type}
        placeholder={placeholder}
        value={field.state.value}
        onChange={(e) => field.handleChange(e.target.value)}
        onBlur={field.handleBlur}
        aria-invalid={showError || undefined}
      />
      {showError ? (
        <p className="text-sm text-destructive">{errorMessage(errors[0])}</p>
      ) : null}
    </div>
  )
}
