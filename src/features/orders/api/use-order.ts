import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { livePoll } from '@/lib/realtime/connection';
import { isNetworkError } from '@/lib/offline/network-error';
import { localOrders } from '../lib/local-orders';
import { orderKeys } from './keys';
import { LIVE_REFRESH_MS } from './use-open-orders';

export function useOrder(id: string) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: async () => {
      try {
        return unwrap(await api.GET('/v1/orders/{id}', { params: { path: { id } } }));
      } catch (error) {
        // Offline, an order this till opened or added to is still on the till.
        const local = isNetworkError(error) ? await localOrders.get(id) : undefined;
        if (local) return local;
        throw error;
      }
    },
    refetchInterval: livePoll(LIVE_REFRESH_MS),
  });
}
