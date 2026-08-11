import type {
  ListTodosPage,
  TodosRepository,
} from '../ports/todos-repository.port'

interface Deps {
  repo: TodosRepository
  actor: { id: string }
}

// The contract's `cursor` is `string | null | undefined` (zod `.nullish()`); the
// port wants `string | null`. Normalize `undefined` -> `null` here.
export interface ListTodosUseCaseInput {
  status: 'all' | 'active' | 'completed'
  search: string
  cursor?: string | null
  limit: number
}

// Ownership is bound to the authenticated actor; never trusted from input.
export const makeListTodos =
  ({ repo, actor }: Deps) =>
  async (input: ListTodosUseCaseInput): Promise<ListTodosPage> => {
    return repo.list({
      ...input,
      ownerId: actor.id,
      cursor: input.cursor ?? null,
    })
  }
