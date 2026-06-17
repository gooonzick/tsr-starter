import type { Todo } from '../../domain/todo'
import type { TodosRepository } from '../ports/todos-repository.port'

interface Deps {
  repo: TodosRepository
  actor: { id: string }
}

// Lightweight functional "clean architecture": deps in, behaviour out.
// No DI container — just a factory. Trivially unit-testable with a fake repo.
export const makeListTodos =
  ({ repo, actor }: Deps) =>
  async (): Promise<Todo[]> => {
    return repo.list(actor.id)
  }
