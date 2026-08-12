import { createFormHook } from '@tanstack/react-form'
import { fieldContext, formContext } from './form-context'
import { TextField } from './fields/text-field'
import { SubmitButton } from './submit-button'

export const { useAppForm, withForm } = createFormHook({
  fieldComponents: { TextField },
  formComponents: { SubmitButton },
  fieldContext,
  formContext,
})

// The hooked-form instance type returned by `useAppForm()`. Named so shared
// field components can refer to it via a type-only import instead of a
// `typeof useAppForm` query (which would force a value import).
export type AppFormInstance = ReturnType<typeof useAppForm>
