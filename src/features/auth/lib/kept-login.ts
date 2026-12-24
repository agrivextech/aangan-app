import { create } from 'zustand';
import { renewToKeep, resumeSession } from '@/lib/auth/session';
import { useSessionState } from '@/lib/auth/session-state';
import { kv } from '@/lib/storage/kv';
import { vault } from '@/lib/storage/secret';

export interface KeptPerson {
  name: string;
  business: string;
}
export type ResumeResult = 'open' | 'cancelled' | 'ended';

const KEY = 'kept-login';

interface KeptState {
  /** Who ended their shift on this phone and can come back with a fingerprint. */
  person: KeptPerson | null;
  /** The kept login turned out to be over, which the password form then explains. */
  hasEnded: boolean;
}

export const useKeptLogin = create<KeptState>()(() => ({ person: null, hasEnded: false }));

/** At start. A signed-in app has nothing kept: a copy left by a crash would be out of date. */
export async function loadKeptLogin(): Promise<void> {
  if (useSessionState.getState().status === 'signed-in') return forgetKeptLogin();
  const person = await kv.get<KeptPerson>(KEY).catch(() => undefined);
  useKeptLogin.setState({ person: person ?? null });
}

/**
 * Locks this session behind the fingerprint. False when the person did not confirm: they are
 * then still signed in, with nothing changed.
 */
export async function keepLogin(person: KeptPerson, prompt: string): Promise<boolean> {
  const token = await renewToKeep();
  // The API has ended the session, so the app is already back at sign-in.
  if (!token) return true;
  const isKept = await vault.set(token, prompt).then(
    () => true,
    () => false,
  );
  if (!isKept) return false;
  await kv.set(KEY, person);
  useKeptLogin.setState({ person });
  return true;
}

/** Throws without a connection; the kept login stays for the next try. */
export async function resumeLogin(prompt: string): Promise<ResumeResult> {
  let token: string | null;
  try {
    token = await vault.get(prompt);
  } catch {
    return 'cancelled';
  }
  const isOpen = !!token && (await resumeSession(token));
  await forgetKeptLogin();
  if (isOpen) return 'open';
  useKeptLogin.setState({ hasEnded: true });
  return 'ended';
}

export async function forgetKeptLogin(): Promise<void> {
  await Promise.all([vault.del(), kv.del(KEY)]).catch(() => undefined);
  useKeptLogin.setState({ person: null, hasEnded: false });
}
