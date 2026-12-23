import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { livePoll } from '@/lib/realtime/connection';
import type { MenuChannel, MenuOrderType } from '../types';

/** Sold-out flags change during service: the socket pushes them, polling backs it up. */
const MENU_STALE_MS = 120_000;

export const posMenuKeys = { all: () => ['pos-menu'] as const };

export function usePosMenu(orderType: MenuOrderType, channel: MenuChannel = 'POS') {
  return useQuery({
    queryKey: [...posMenuKeys.all(), orderType, channel] as const,
    queryFn: async () =>
      unwrap(await api.GET('/v1/menu/pos', { params: { query: { orderType, channel } } })),
    staleTime: MENU_STALE_MS,
    refetchInterval: livePoll(MENU_STALE_MS),
  });
}
