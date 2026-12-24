import { secret } from '@/lib/storage/secret';

const KEY = 'device-tokens';
/** One for each person who signs in on this phone; the longest unused drops off. */
const MAX_TOKENS = 5;
/** Never part of a token. */
const BETWEEN = '.';

export async function readDeviceTokens(): Promise<string[]> {
  const saved = await secret.get(KEY).catch(() => null);
  return saved ? saved.split(BETWEEN) : [];
}

/** Outlives signing out: it says which phone this is, and opens nothing without a password. */
export async function saveDeviceToken(token: string): Promise<void> {
  const others = (await readDeviceTokens()).filter((saved) => saved !== token);
  await secret.set(KEY, [token, ...others].slice(0, MAX_TOKENS).join(BETWEEN));
}
