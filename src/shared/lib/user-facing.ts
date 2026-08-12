// A neutral, client-safe primitive shared by the server (thrower) and the
// client (catcher). Lives under `shared/lib` — not `form-errors.ts` — so the
// server-side application/domain layers can mark a message user-facing without
// depending on a presentation module.
//
// Error.message crosses the server→client RPC boundary as plain text. A generic
// `new Error('...')` therefore cannot be trusted to be user-safe, but a domain
// rule the user must see still needs to reach them. `userFacing(msg)` prefixes
// the message with a distinctive marker; the presentation layer
// (`caughtErrorMessage`) strips the marker and surfaces the message, while every
// unmarked error (Postgres/driver constraints, network failures) stays masked
// behind a fallback. The marker is a printable prefix a real driver/library
// error never starts with.
export const USER_FACING_MARKER = '[user] '

export function userFacing(message: string): string {
  return USER_FACING_MARKER + message
}

export function isUserFacing(message: string): boolean {
  return message.startsWith(USER_FACING_MARKER)
}

export function stripUserFacing(message: string): string {
  return message.slice(USER_FACING_MARKER.length)
}
