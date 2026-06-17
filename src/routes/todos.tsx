import { createFileRoute } from '@tanstack/react-router'
import { TodosPage } from '@/pages/todos'

// Thin route wrapper. The serverFns enforce their own auth + validation
// (via authMiddleware + .validator), so the route stays minimal.
export const Route = createFileRoute('/todos')({ component: TodosPage })
