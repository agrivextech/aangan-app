import { create } from 'zustand';
import { onSessionEnd } from '@/lib/auth/session';
import { useSessionState } from '@/lib/auth/session-state';
import { usePreferences } from '@/lib/storage/preferences';
import { hasPhoneLock } from './phone-lock';

/** Long enough to answer a call or scan a QR without unlocking again. */
const GRACE_MS = 60_000;

export const useLockState = create<{ isLocked: boolean }>()(() => ({ isLocked: false }));

export const unlock = () => useLockState.setState({ isLocked: false });

// Signing in again takes the password, which says more than a fingerprint.
onSessionEnd(unlock);

/** Locks a signed-in app, unless it is turned off or the phone itself has no lock. */
export async function lock(): Promise<void> {
  const isWanted = () =>
    usePreferences.getState().hasLock && useSessionState.getState().status === 'signed-in';
  if (isWanted() && (await hasPhoneLock()) && isWanted()) {
    useLockState.setState({ isLocked: true });
  }
}

/** A clock turned back while away counts as a long time, not a short one. */
export function wasAwayLong(leftAt: number, now: number): boolean {
  const away = now - leftAt;
  return away < 0 || away >= GRACE_MS;
}
