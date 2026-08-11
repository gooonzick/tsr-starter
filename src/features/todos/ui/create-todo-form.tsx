import { useAppForm } from '@/shared/ui/form'
import { caughtErrorMessage } from '@/shared/lib/form-errors'
import { createTodoInput } from '@/shared/contracts/todos'
import { useCreateTodo } from '../api/todos.queries'

export function CreateTodoForm() {
  const createTodo = useCreateTodo()

  const form = useAppForm({
    defaultValues: { title: '' },
    validators: { onSubmit: createTodoInput },
    onSubmit: async ({ value, formApi }) => {
      await createTodo.mutateAsync(value)
      formApi.reset()
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        form.handleSubmit()
      }}
      className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"
    >
      <form.AppField name="title">
        {(field) => <field.TextField label="Title" placeholder="Buy milk" />}
      </form.AppField>

      <form.AppForm>
        <form.SubmitButton>Add todo</form.SubmitButton>
      </form.AppForm>

      {createTodo.isError ? (
        <p className="text-sm text-destructive sm:col-span-full">
          {caughtErrorMessage(createTodo.error, 'Could not create the todo')}
        </p>
      ) : null}
    </form>
  )
}
