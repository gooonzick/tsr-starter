import type { Todo } from '../../domain/todo'
import type { TodosRepository } from '../ports/todos-repository.port'

interface Deps {
  repo: TodosRepository
  actor: { id: string }
}

interface Input {
  id: string
}

// Ownership-scoped: only the actor's own todo can be toggled. Returns null when
// no row matches (id, actor.id) — i.e. it was never theirs.
export const makeToggleCompleteTodo =
  ({ repo, actor }: Deps) =>
  async (input: Input): Promise<Todo | null> => {
    return repo.toggleComplete(input.id, actor.id)
  }
