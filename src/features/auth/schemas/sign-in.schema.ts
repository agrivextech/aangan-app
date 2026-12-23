import { z } from 'zod';

const MIN_PASSWORD = 8;

export const signInSchema = z.object({
  email: z.string().trim().min(1, 'required').pipe(z.email('email')),
  password: z.string().min(1, 'required'),
});

export const forgotSchema = signInSchema.pick({ email: true });

export const newPasswordSchema = z.object({
  currentPassword: z.string().min(1, 'required'),
  newPassword: z.string().min(MIN_PASSWORD, 'password'),
});

export const profileSchema = z.object({
  name: z.string().trim().min(1, 'required').max(100, 'tooLong'),
  phone: z
    .string()
    .trim()
    .regex(/^(\+?\d{7,15})?$/, 'phone'),
});

export type SignInValues = z.infer<typeof signInSchema>;
export type ForgotValues = z.infer<typeof forgotSchema>;
export type NewPasswordValues = z.infer<typeof newPasswordSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;
