import { useQueries, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { livePoll } from '@/lib/realtime/connection';
import type { MenuChannel, MenuOrderType } from '../types';

/** Sold-out flags change during service: the socket pushes them, polling backs it up. */
const MENU_STALE_MS = 120_000;

export const posMenuKeys = { all: () => ['pos-menu'] as const };

const menuQuery = (orderType: MenuOrderType, channel: MenuChannel = 'POS') => ({
  queryKey: [...posMenuKeys.all(), orderType, channel] as const,
  queryFn: async () =>
    unwrap(await api.GET('/v1/menu/pos', { params: { query: { orderType, channel } } })),
});

export function usePosMenu(orderType: MenuOrderType, channel?: MenuChannel) {
  return useQuery({
    ...menuQuery(orderType, channel),
    staleTime: MENU_STALE_MS,
    refetchInterval: livePoll(MENU_STALE_MS),
  });
}

const SOLD_HERE: MenuOrderType[] = ['DINE_IN', 'TAKEAWAY', 'DELIVERY'];
const SAVED_FOR_MS = 60 * 60_000;

/** Saves the menus before anyone opens them, so a lost connection never leaves an empty one. */
export function useMenusSaved(isSelling: boolean) {
  useQueries({
    queries: SOLD_HERE.map((orderType) => ({
      ...menuQuery(orderType),
      staleTime: SAVED_FOR_MS,
      enabled: isSelling,
    })),
  });
}
