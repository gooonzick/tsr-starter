import type { TodosRepository } from '../ports/todos-repository.port'

interface Deps {
  repo: TodosRepository
  actor: { id: string }
}

interface Input {
  id: string
}

// Ownership-scoped delete. Returns false (no-op) when nothing matched.
export const makeDeleteTodo =
  ({ repo, actor }: Deps) =>
  async (input: Input): Promise<boolean> => {
    return repo.delete(input.id, actor.id)
  }
