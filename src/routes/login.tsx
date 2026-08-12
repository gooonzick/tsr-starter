import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'
import { getSession } from '@/server/shared/auth/auth.functions'
import { safeRedirectTarget } from '@/shared/lib/redirect'
import { AuthPage } from '@/pages/auth'

const loginSearchSchema = z.object({
  redirect: z.string().optional(),
})

export const Route = createFileRoute('/login')({
  validateSearch: loginSearchSchema,
  beforeLoad: async ({ search }) => {
    const session = await getSession()
    if (session?.user) {
      throw redirect({ to: safeRedirectTarget(search.redirect) })
    }
  },
  component: LoginRouteComponent,
})

// The route owns search params and hands the target down; AuthPage/AuthForm stay
// route-agnostic.
function LoginRouteComponent() {
  const search = Route.useSearch()
  return <AuthPage redirect={search.redirect} />
}
