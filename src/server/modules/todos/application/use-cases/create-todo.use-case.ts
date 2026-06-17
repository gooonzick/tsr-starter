import type { Todo } from '../../domain/todo'
import { assertTodoIsValid } from '../../domain/todo'
import type { TodosRepository } from '../ports/todos-repository.port'

interface Deps {
  repo: TodosRepository
  actor: { id: string }
}

interface Input {
  title: string
}

// Ownership is assigned from the authenticated actor — never trusted from input.
export const makeCreateTodo =
  ({ repo, actor }: Deps) =>
  async (input: Input): Promise<Todo> => {
    const newTodo = { ...input, ownerId: actor.id }
    assertTodoIsValid(newTodo)
    return repo.create(newTodo)
  }
