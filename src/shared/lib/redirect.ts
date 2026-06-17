// Only honor app-relative paths; reject external/protocol-relative URLs and
// /login itself (which would loop). Falls back to /dashboard.
export function safeRedirectTarget(redirect: string | undefined): string {
  if (
    redirect &&
    redirect.startsWith('/') &&
    !redirect.startsWith('//') &&
    !redirect.startsWith('/login')
  ) {
    return redirect
  }
  return '/dashboard'
}
