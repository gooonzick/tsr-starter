import { Card } from '@/shared/ui/card'
import { AuthForm } from '@/features/auth'

export default function AuthPage({ redirect }: { redirect?: string }) {
  return (
    <main className="page-wrap flex min-h-[70vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-sm bg-[var(--surface)] p-6 sm:p-8">
        <AuthForm redirect={redirect} />
      </Card>
    </main>
  )
}
