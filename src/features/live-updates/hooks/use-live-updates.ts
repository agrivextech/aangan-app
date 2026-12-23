import { useQueryClient, type QueryKey } from '@tanstack/react-query';
import { useEffect } from 'react';
import { closeSocket, openSocket } from '@/lib/realtime/socket';
import { EVENT_KEYS, RECONNECT_KEYS, uniqueKeys } from '../lib/event-keys';

/** A rush of events (a big order fired line by line) becomes one refetch per list. */
const BATCH_MS = 150;

/** Keeps this till's screens in step with every other till, KDS and guest phone. */
export function useLiveUpdates(isEnabled: boolean): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isEnabled) return;
    let pending: QueryKey[] = [];
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stale = (keys: readonly QueryKey[]) => {
      pending.push(...keys);
      timer ??= setTimeout(() => {
        const keysNow = uniqueKeys(pending);
        pending = [];
        timer = undefined;
        keysNow.forEach((queryKey) => void queryClient.invalidateQueries({ queryKey }));
      }, BATCH_MS);
    };

    let hasConnected = false;
    const socket = openSocket();
    socket.on('ready', () => {
      if (hasConnected) stale(RECONNECT_KEYS);
      hasConnected = true;
    });
    socket.onAny((event: string) => stale(EVENT_KEYS[event] ?? []));
    return () => {
      clearTimeout(timer);
      closeSocket(socket);
    };
  }, [isEnabled, queryClient]);
}
