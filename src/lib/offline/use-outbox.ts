import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useSyncExternalStore } from 'react';
import { flushOutbox, outboxStore } from './outbox';
import { useOnline } from './use-online';

const RETRY_MS = 20_000;

export function useOutbox() {
  return useSyncExternalStore(outboxStore.subscribe, outboxStore.get, outboxStore.empty);
}

/** Sends what the till saved offline as soon as it is back, and keeps trying while it waits. */
export function useOutboxSync() {
  const queryClient = useQueryClient();
  const isOnline = useOnline();
  const { waiting } = useOutbox();
  const hasWaiting = waiting.length > 0;
  useEffect(() => {
    if (!isOnline || !hasWaiting) return;
    const run = () =>
      flushOutbox()
        .then((sent) => {
          if (sent) void queryClient.invalidateQueries();
        })
        .catch(() => undefined);
    void run();
    const timer = setInterval(run, RETRY_MS);
    return () => clearInterval(timer);
  }, [isOnline, hasWaiting, queryClient]);
}
