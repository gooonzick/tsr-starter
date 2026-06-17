import {
  useInfiniteQuery,
  useMutation,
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
  ListTodosResult,
  TodoStatus,
  ToggleTodoInput,
} from '@/shared/contracts/todos'

// Root key for the whole todos family; filter params extend it.
const todosKey = ['todos'] as const

interface TodosFilter {
  status: TodoStatus
  search: string
}

export function useInfiniteTodos({ status, search }: TodosFilter) {
  return useInfiniteQuery({
    queryKey: [...todosKey, { status, search }] as const,
    queryFn: ({ pageParam }) =>
      listTodos({ data: { status, search, cursor: pageParam } }),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage: ListTodosResult) => lastPage.nextCursor,
  })
}

export function useCreateTodo() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateTodoInput) => createTodo({ data }),
    // Invalidate the entire todos family (all filter/search combinations).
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
