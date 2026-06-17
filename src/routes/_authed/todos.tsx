import { createFileRoute } from '@tanstack/react-router'
import { TodosPage } from '@/pages/todos'

export const Route = createFileRoute('/_authed/todos')({
  component: TodosPage,
})
