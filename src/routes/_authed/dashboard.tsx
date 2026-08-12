import { createFileRoute } from '@tanstack/react-router'
import { DashboardPage } from '@/pages/dashboard'

export const Route = createFileRoute('/_authed/dashboard')({
  component: DashboardRouteComponent,
})

// The route reads the authenticated user from context and hands it down;
// DashboardPage stays route-agnostic.
function DashboardRouteComponent() {
  const { user } = Route.useRouteContext()
  return <DashboardPage user={user} />
}
