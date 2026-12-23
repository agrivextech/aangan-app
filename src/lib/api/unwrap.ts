import { ApiError, type ApiErrorBody } from './api-error';

interface FetchResult<T> {
  data?: T;
  error?: unknown;
  response: Response;
}

/** Turns an openapi-fetch result into data or a thrown ApiError, for TanStack Query. */
export function unwrap<T>({ data, error, response }: FetchResult<T>): T {
  if (error !== undefined || !response.ok) {
    throw new ApiError(response.status, error as ApiErrorBody | undefined);
  }
  return data as T;
}
