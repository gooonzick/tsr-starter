import { createFileRoute } from '@tanstack/react-router'
import { DealsPage } from '@/pages/deals'

// Thin route wrapper. The serverFns enforce their own auth + validation
// (via authMiddleware + .validator), so the route stays minimal.
export const Route = createFileRoute('/deals')({ component: DealsPage })
