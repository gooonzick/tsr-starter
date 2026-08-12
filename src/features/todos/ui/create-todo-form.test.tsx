import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { userFacing } from '@/shared/lib/user-facing'
import { CreateTodoForm } from './create-todo-form'

const mutateAsync = vi.fn().mockResolvedValue(undefined)
let hookState = {
  mutateAsync,
  isPending: false,
  isError: false,
  error: null as Error | { message: string } | null,
}

vi.mock('@/features/todos/api/todos.queries', () => ({
  useCreateTodo: () => hookState,
}))

beforeEach(() => {
  mutateAsync.mockClear()
  hookState = { mutateAsync, isPending: false, isError: false, error: null }
})
afterEach(cleanup)

describe('CreateTodoForm', () => {
  it('blocks submit and shows a validation error on empty title', async () => {
    const user = userEvent.setup()
    render(<CreateTodoForm />)
    await user.click(screen.getByRole('button', { name: 'Add todo' }))
    // zod v4 min(1) emits: "Too small: expected string to have >=1 characters"
    expect(
      await screen.findByText(/too small|at least 1|required|invalid/i),
    ).toBeInTheDocument()
    expect(mutateAsync).not.toHaveBeenCalled()
  })

  it('submits a valid title and resets the field', async () => {
    const user = userEvent.setup()
    render(<CreateTodoForm />)
    const input = screen.getByLabelText('Title')
    await user.type(input, 'Buy milk')
    await user.click(screen.getByRole('button', { name: 'Add todo' }))
    expect(mutateAsync).toHaveBeenCalledWith({ title: 'Buy milk' })
    expect(input).toHaveValue('')
  })

  it('surfaces a mutation error', () => {
    hookState = {
      mutateAsync,
      isPending: false,
      isError: true,
      error: { message: 'Boom' },
    }
    render(<CreateTodoForm />)
    expect(screen.getByText('Could not create the todo')).toBeInTheDocument()
  })

  it('surfaces a userFacing-marked mutation error', () => {
    hookState = {
      mutateAsync,
      isPending: false,
      isError: true,
      error: new Error(userFacing('You already have a todo with that title')),
    }
    render(<CreateTodoForm />)
    expect(
      screen.getByText('You already have a todo with that title'),
    ).toBeInTheDocument()
  })

  it('masks an unmarked mutation error behind the fallback', () => {
    hookState = {
      mutateAsync,
      isPending: false,
      isError: true,
      error: new Error(
        'duplicate key value violates unique constraint "todos_owner_title_unique"',
      ),
    }
    render(<CreateTodoForm />)
    expect(screen.getByText('Could not create the todo')).toBeInTheDocument()
    expect(screen.queryByText(/duplicate key/i)).not.toBeInTheDocument()
  })
})
