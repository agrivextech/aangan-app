import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { livePoll } from '@/lib/realtime/connection';
import type { OrderType } from '../types';
import { orderKeys } from './keys';
import { LIVE_REFRESH_MS } from './use-open-orders';

/** Today's orders with food still to hand over, paid or not. */
export function usePickupOrders(type: OrderType) {
  return useQuery({
    queryKey: orderKeys.pickup(type),
    queryFn: async () =>
      unwrap(await api.GET('/v1/orders/pickup', { params: { query: { type } } })),
    refetchInterval: livePoll(LIVE_REFRESH_MS),
  });
}

export function useHandOver() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.POST('/v1/orders/{id}/hand-over', { params: { path: { id } } })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.all() }),
  });
}
