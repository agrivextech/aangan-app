import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { livePoll } from '@/lib/realtime/connection';
import { orderKeys } from './keys';

/** Without the socket, other tills' changes show within this long. */
export const LIVE_REFRESH_MS = 15_000;

export function useOpenOrders(isEnabled = true) {
  return useQuery({
    queryKey: orderKeys.open(),
    queryFn: async () => unwrap(await api.GET('/v1/orders')),
    refetchInterval: livePoll(LIVE_REFRESH_MS),
    enabled: isEnabled,
  });
}
