import { isApiError } from '@/lib/api/api-error';

export interface BusinessChoice {
  id: string;
  name: string;
}

/** The API answers with the businesses to pick from when an email is on more than one. */
export function businessesIn(error: unknown): BusinessChoice[] {
  if (!isApiError(error) || error.code !== 'BUSINESS_REQUIRED') return [];
  const details = error.details as { businesses?: BusinessChoice[] } | undefined;
  return details?.businesses ?? [];
}
