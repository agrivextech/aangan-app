import { useSyncExternalStore } from 'react';

let isLive = false;
const listeners = new Set<() => void>();

/** Set by the socket: true while the API is pushing changes to this till. */
export function setLive(next: boolean): void {
  if (isLive === next) return;
  isLive = next;
  listeners.forEach((notify) => notify());
}

export function isSocketLive(): boolean {
  return isLive;
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

export function useSocketLive(): boolean {
  return useSyncExternalStore(subscribe, isSocketLive, () => false);
}

/** While the socket is up, polling is only a safety net for a missed event. */
export const LIVE_SAFETY_MS = 60_000;

/**
 * A refetchInterval that polls at `offlineMs` without the socket and slowly with it.
 * TanStack reads it after every fetch, so the pace follows the connection.
 */
export function livePoll(offlineMs: number): () => number {
  return () => (isLive ? Math.max(offlineMs, LIVE_SAFETY_MS) : offlineMs);
}
