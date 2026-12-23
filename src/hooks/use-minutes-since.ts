import { useNow } from 'use-intl';

const MINUTE_MS = 60_000;

/** Whole minutes since a moment, ticking once a minute. */
export function useMinutesSince(since: string | Date): number {
  const now = useNow({ updateInterval: MINUTE_MS });
  return Math.max(0, Math.floor((now.getTime() - new Date(since).getTime()) / MINUTE_MS));
}
