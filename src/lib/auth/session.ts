import { ApiError, type ApiErrorBody } from '@/lib/api/api-error';
import { API_URL } from '@/lib/api/config';
import { PHONE_HEADER } from '@/lib/api/phone-header';
import type { components } from '@/lib/api/schema';
import { unlessAway } from '@/lib/api/unless-away';
import { secret } from '@/lib/storage/secret';

export type AuthTokens = components['schemas']['AuthTokensDto'];

const REFRESH_KEY = 'refresh-token';
const UNAUTHORIZED = 401;

let accessToken: string | null = null;
let pendingRefresh: Promise<string | null> | null = null;
const endListeners = new Set<() => void>();

/** Keeps the refresh token encrypted on the phone and the access token in memory only. */
export async function saveSession(tokens: AuthTokens): Promise<void> {
  accessToken = tokens.accessToken;
  await secret.set(REFRESH_KEY, tokens.refreshToken);
}

export const readRefreshToken = () => secret.get(REFRESH_KEY);

/** Forgets the session and tells the app, which goes back to sign-in. */
export async function endSession(): Promise<void> {
  accessToken = null;
  await secret.del(REFRESH_KEY);
  endListeners.forEach((notify) => notify());
}

export function onSessionEnd(notify: () => void): () => void {
  endListeners.add(notify);
  return () => endListeners.delete(notify);
}

/**
 * Swaps the refresh token for a new pair. Concurrent callers share one request:
 * the API rotates refresh tokens, so two parallel refreshes would revoke each other.
 */
export function refreshAccessToken(): Promise<string | null> {
  pendingRefresh ??= requestRefresh().finally(() => {
    pendingRefresh = null;
  });
  return pendingRefresh;
}

export async function getAccessToken(): Promise<string | null> {
  return accessToken ?? refreshAccessToken();
}

/** Swaps this session for one that may rest for weeks, to lock behind a fingerprint. */
export async function renewToKeep(): Promise<string | null> {
  await pendingRefresh?.catch(() => null);
  pendingRefresh = requestRefresh({ keep: true }).finally(() => {
    pendingRefresh = null;
  });
  return (await pendingRefresh) ? readRefreshToken() : null;
}

/** Goes on with a kept session. False when the API no longer accepts it. */
export async function resumeSession(refreshToken: string): Promise<boolean> {
  await secret.set(REFRESH_KEY, refreshToken);
  try {
    return !!(await refreshAccessToken());
  } catch (error) {
    // No connection: the kept copy stays, and this one must not look like a signed-in app.
    await secret.del(REFRESH_KEY);
    throw error;
  }
}

async function requestRefresh({ keep }: { keep?: boolean } = {}): Promise<string | null> {
  const refreshToken = await readRefreshToken();
  if (!refreshToken) return null;
  const response = await unlessAway(
    fetch(`${API_URL}/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...PHONE_HEADER },
      body: JSON.stringify({ refreshToken, keep }),
    }),
  );
  const body: unknown = await response.json().catch(() => undefined);
  if (response.status === UNAUTHORIZED) {
    await endSession();
    return null;
  }
  if (!response.ok) throw new ApiError(response.status, body as ApiErrorBody);
  const tokens = body as AuthTokens;
  await saveSession(tokens);
  return tokens.accessToken;
}
