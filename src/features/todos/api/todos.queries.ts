import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  createTodo,
  deleteTodo,
  listTodos,
  toggleTodo,
} from '@/server/modules/todos/api/todos.functions'
// Types only — `import type` keeps the server graph out of the client bundle.
import type {
  CreateTodoInput,
  DeleteTodoInput,
  ToggleTodoInput,
} from '@/server/modules/todos/api/todos.schemas'

const todosKey = ['todos'] as const

// Shared query config: usable in route loaders (`queryClient.ensureQueryData`)
// and in components via `useTodos`. The serverFn is the contract, so types flow
// end-to-end across the network boundary for free.
export function todosQueryOptions() {
  return queryOptions({
    queryKey: todosKey,
    queryFn: () => listTodos(),
  })
}

export function useTodos() {
  return useQuery(todosQueryOptions())
}

export function useCreateTodo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateTodoInput) => createTodo({ data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: todosKey }),
  })
}

export function useToggleTodo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: ToggleTodoInput) => toggleTodo({ data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: todosKey }),
  })
}

export function useDeleteTodo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: DeleteTodoInput) => deleteTodo({ data }),
    onSuccess: () => qc.invalidateQueries({ queryKey: todosKey }),
  })
}
