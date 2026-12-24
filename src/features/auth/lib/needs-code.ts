import { isApiError } from '@/lib/api/api-error';

/** The API asks for a sign-in code only after a right password. */
export const needsCode = (error: unknown): boolean =>
  isApiError(error) && error.code === 'CODE_REQUIRED';
