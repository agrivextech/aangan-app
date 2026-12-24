import createClient from 'openapi-fetch';
import { Platform } from 'react-native';
import { endSession, getAccessToken, refreshAccessToken } from '@/lib/auth/session';
import { phoneAgent } from './phone-agent';
import { API_URL } from './config';
import type { paths } from './schema';

/** Lets people recognise this phone in their list of devices. A browser names itself. */
const PHONE_HEADER: Record<string, string> =
  Platform.OS === 'android' ? { 'User-Agent': phoneAgent(Platform.constants) } : {};

const UNAUTHORIZED = 401;
const TIMEOUT_MS = 20_000;

interface Prepared {
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: string | FormData;
}

/** Read once up front, because a retry cannot read the same request body again. */
async function prepare(request: Request): Promise<Prepared> {
  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
  const body = hasBody ? await request.text() : undefined;
  return {
    url: request.url,
    method: request.method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body || undefined,
  };
}

/** On a weak connection a request can hang for minutes; give up and let the caller decide. */
async function send({ url, ...init }: Prepared, token?: string): Promise<Response> {
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), TIMEOUT_MS);
  const headers = token ? { ...init.headers, Authorization: `Bearer ${token}` } : init.headers;
  try {
    return await fetch(url, { ...init, headers, signal: abort.signal });
  } catch (error) {
    throw abort.signal.aborted ? new TypeError('Request timed out') : error;
  } finally {
    clearTimeout(timer);
  }
}

const signedOut = () =>
  new Response(JSON.stringify({ statusCode: UNAUTHORIZED, code: 'SESSION_EXPIRED' }), {
    status: UNAUTHORIZED,
    headers: { 'Content-Type': 'application/json' },
  });

/** Sends the bearer token; on 401 refreshes once and retries, then ends the session. */
async function authSend(prepared: Prepared): Promise<Response> {
  const token = await getAccessToken();
  if (!token) return signedOut();
  const response = await send(prepared, token);
  if (response.status !== UNAUTHORIZED) return response;

  const fresh = await refreshAccessToken();
  if (!fresh) return signedOut();
  const retried = await send(prepared, fresh);
  if (retried.status === UNAUTHORIZED) await endSession();
  return retried;
}

export const api = createClient<paths>({
  baseUrl: API_URL,
  fetch: async (request) => authSend(await prepare(request)),
});

/** Sends files. A form cannot be read back out of a request, so it goes out untouched. */
export const sendForm =
  (body: FormData) =>
  ({ url, method }: Request): Promise<Response> =>
    authSend({ url, method, headers: {}, body });

/** For signing in and resetting a password: no token to send yet. */
export const publicApi = createClient<paths>({
  baseUrl: API_URL,
  fetch: async (request) => {
    const prepared = await prepare(request);
    return send({ ...prepared, headers: { ...prepared.headers, ...PHONE_HEADER } });
  },
});
