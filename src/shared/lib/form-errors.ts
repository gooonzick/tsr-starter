// Shared helpers for surfacing form/server errors in forms and dialogs.
//
// `userFacing` (the marker a use-case prefixes to a user-facing message) lives
// in the neutral `shared/lib/user-facing` module so server use-cases can import
// it too; re-exported here for presentation callers.
import { isUserFacing, stripUserFacing, userFacing } from './user-facing'

export { userFacing }

// Flatten a zod (standard-schema) error to its first human-readable message.
// Mirrors the shape zod exposes: `{ issues: [{ message, path }] }`. Returns the
// first issue as `path: message` when the error anchors to a field, or just
// `message` for form-level (root) errors.
export function firstZodErrorMessage(error: {
  issues: Array<{ message: string; path: Array<string | number | symbol> }>
}): string {
  if (error.issues.length === 0) return 'Invalid input'
  const first = error.issues[0]
  const path = first.path.map((segment) => String(segment)).join('.')
  return path === '' ? first.message : `${path}: ${first.message}`
}

// Coerce a caught `unknown` to a user-facing string. An intentionally-thrown
// user-facing string is surfaced verbatim; a `userFacing(...)`-marked Error is
// surfaced with the marker stripped; every other `Error` instance is treated as
// internal (Postgres/driver constraints, network failures, domain asserts) and
// masked behind `fallback`, so raw internals never reach the user.
export function caughtErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === 'string' && err.trim() !== '') return err
  if (err instanceof Error && isUserFacing(err.message)) {
    const stripped = stripUserFacing(err.message)
    if (stripped.trim() !== '') return stripped
  }
  return fallback
}

// First human-readable message from a TanStack Form FORM-LEVEL error
// collection (the `s.errors` from a `form.Subscribe`). Unlike
// `firstZodErrorMessage` — which expects a zod `{ issues: [...] }` envelope —
// form-level errors arrive as an opaque nested structure (issue objects,
// arrays of issues, wrapped values) when a standard-schema validator runs at
// the form level. This walks that structure depth-first for the first
// `.message` string and returns `fallback` when none is found, so the caller
// always renders something.
export function firstFormErrorMessage(
  errors: unknown,
  fallback: string,
): string | null {
  // No errors at all → return null so the caller renders nothing. Only apply
  // the fallback when errors ARE present but none yielded a `.message` string
  // (an unexpected shape), so the user always sees something actionable.
  if (errors == null) return null
  if (Array.isArray(errors) && errors.length === 0) return null
  return extractFirstMessage(errors) ?? fallback
}

function extractFirstMessage(value: unknown): string | null {
  if (value == null) return null
  if (typeof value === 'string') return value
  if (Array.isArray(value)) {
    for (const v of value) {
      const m = extractFirstMessage(v)
      if (m) return m
    }
    return null
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>
    if (typeof obj.message === 'string') return obj.message
    for (const v of Object.values(obj)) {
      const m = extractFirstMessage(v)
      if (m) return m
    }
  }
  return null
}
