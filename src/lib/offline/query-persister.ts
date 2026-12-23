import type { Persister } from '@tanstack/react-query-persist-client';
import { kv } from '@/lib/storage/kv';

const KEY = 'query-cache';

/** Keeps what the phone last loaded (menu, floor, open orders) so it still shows offline. */
export const queryPersister: Persister = {
  persistClient: (client) => kv.set(KEY, client).catch(() => undefined),
  restoreClient: () => kv.get(KEY).catch(() => undefined) as ReturnType<Persister['restoreClient']>,
  removeClient: () => kv.del(KEY).catch(() => undefined),
};
