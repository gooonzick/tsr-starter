import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { useCreateTodo } from '../api/todos.queries'

export function CreateTodoForm() {
  const [title, setTitle] = useState('')
  const createTodo = useCreateTodo()

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    createTodo.mutate(
      { title },
      { onSuccess: () => setTitle('') },
    )
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end"
    >
      <div className="grid gap-1.5">
        <Label htmlFor="todo-title">Title</Label>
        <Input
          id="todo-title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Buy milk"
          required
        />
      </div>

      <Button type="submit" disabled={createTodo.isPending}>
        {createTodo.isPending ? 'Adding…' : 'Add todo'}
      </Button>

      {createTodo.isError ? (
        <p className="text-sm text-destructive sm:col-span-full">
          {createTodo.error.message}
        </p>
      ) : null}
    </form>
  )
}
