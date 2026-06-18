import { z } from 'zod'

export const signInInput = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const signUpInput = signInInput.extend({
  name: z.string().min(1, 'Name is required'),
})

export type SignInInput = z.infer<typeof signInInput>
export type SignUpInput = z.infer<typeof signUpInput>
