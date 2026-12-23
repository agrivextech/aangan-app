/** fetch rejects with a TypeError when the request never reached a server. */
export function isNetworkError(error: unknown): boolean {
  return error instanceof TypeError;
}
