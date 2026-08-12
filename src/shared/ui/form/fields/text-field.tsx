import type { ComponentProps } from 'react'
import { useFieldContext } from '../form-context'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { FieldError, fieldErrorId } from './field-error'

type TextFieldProps = {
  label: string
  type?:
    | 'text'
    | 'email'
    | 'password'
    | 'date'
    | 'datetime-local'
    | 'number'
    | 'tel'
  placeholder?: string
} & Pick<ComponentProps<'input'>, 'autoComplete' | 'inputMode' | 'spellCheck'>

export function TextField({
  label,
  type = 'text',
  placeholder,
  autoComplete,
  inputMode,
  spellCheck,
}: TextFieldProps) {
  const field = useFieldContext<string>()
  const { errors, isTouched, isBlurred } = field.state.meta
  // Show inline errors once the field has been interacted with OR the user has
  // attempted to submit — otherwise an untouched-but-invalid first submit shows
  // no per-field pointer (TanStack Form does not auto-touch fields on submit).
  const submitted = field.form.state.submissionAttempts > 0
  const showError = errors.length > 0 && (isTouched || isBlurred || submitted)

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
        autoComplete={autoComplete}
        inputMode={inputMode}
        spellCheck={spellCheck}
        value={field.state.value}
        onChange={(e) => field.handleChange(e.target.value)}
        onBlur={field.handleBlur}
        aria-invalid={showError || undefined}
        aria-describedby={showError ? fieldErrorId(field.name) : undefined}
      />
      <FieldError name={field.name} errors={errors} show={showError} />
    </div>
  )
}
