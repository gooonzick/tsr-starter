// Postgres wraps UNIQUE-violation errors in nested `cause` chains (driver →
// query-builder → original error). Walk the chain to find the 23505 with the
// given constraint name. Shared by every Drizzle adapter that maps a unique-
// constraint collision to a domain error.
export function isUniqueViolation(error: unknown, constraint: string): boolean {
  const seen = new Set<object>()
  let current = error
  while (
    typeof current === 'object' &&
    current !== null &&
    !seen.has(current)
  ) {
    seen.add(current)
    const dbError = current as {
      cause?: unknown
      code?: unknown
      constraint?: unknown
    }
    if (dbError.code === '23505' && dbError.constraint === constraint) {
      return true
    }
    current = dbError.cause
  }
  return false
}
