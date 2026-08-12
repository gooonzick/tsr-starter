import { authClient } from '@/shared/api/auth-client'
import { Link } from '@tanstack/react-router'
import { Button } from '@/shared/ui/button'

export default function BetterAuthHeader() {
  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return (
      <div className="h-8 w-8 rounded border border-[var(--line)] bg-[var(--surface-2)] animate-pulse" />
    )
  }

  if (session?.user) {
    return (
      <div className="flex items-center gap-2">
        {session.user.image ? (
          <img
            src={session.user.image}
            alt=""
            className="h-8 w-8 rounded border border-[var(--line)] object-cover"
          />
        ) : (
          <div className="flex h-8 w-8 items-center justify-center rounded border border-[var(--line)] bg-[var(--surface-2)]">
            <span className="font-mono text-xs font-medium text-[var(--text-dim)]">
              {session.user.name.charAt(0).toUpperCase() || 'U'}
            </span>
          </div>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void authClient.signOut()
          }}
        >
          Sign out
        </Button>
      </div>
    )
  }

  return (
    <Button
      nativeButton={false}
      render={<Link to="/login" />}
      variant="outline"
      size="sm"
    >
      Sign in
    </Button>
  )
}
