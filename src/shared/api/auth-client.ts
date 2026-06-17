import { createAuthClient } from 'better-auth/react'

// No `.server` suffix — this is the client SDK. Better Auth recommends using
// the authClient on the client rather than calling auth.api directly, so that
// cookies are handled correctly.
export const authClient = createAuthClient({
  // baseURL defaults to same-origin; set explicitly if your API lives elsewhere.
})

export const { signIn, signUp, signOut, useSession } = authClient
