import { create } from 'zustand';
import { onSessionEnd } from '@/lib/auth/session';
import { useSessionState } from '@/lib/auth/session-state';
import { usePreferences } from '@/lib/storage/preferences';
import { hasPhoneLock } from './phone-lock';

/** Long enough to answer a call or scan a QR; the business may choose otherwise. */
const GRACE_MINUTES = 1;
const MINUTE_MS = 60_000;

export const useLockState = create<{ isLocked: boolean }>()(() => ({ isLocked: false }));

export const unlock = () => useLockState.setState({ isLocked: false });

// Signing in again takes the password, which says more than a fingerprint.
onSessionEnd(unlock);

/** Locks a signed-in app, if it is turned on and the phone itself has a lock. */
export async function lock(): Promise<void> {
  const isWanted = () =>
    usePreferences.getState().hasLock && useSessionState.getState().status === 'signed-in';
  if (isWanted() && (await hasPhoneLock()) && isWanted()) {
    useLockState.setState({ isLocked: true });
  }
}

/** A clock turned back while away counts as a long time, not a short one. */
export function wasAwayLong(leftAt: number, now: number, minutes = GRACE_MINUTES): boolean {
  const away = now - leftAt;
  return away < 0 || away >= minutes * MINUTE_MS;
}
