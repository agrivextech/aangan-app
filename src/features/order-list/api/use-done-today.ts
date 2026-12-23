import { useQuery } from '@tanstack/react-query';
import { type Order, orderKeys } from '@/features/orders';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

const DONE: Order['status'][] = ['CLOSED', 'CANCELLED'];

/** Paid and cancelled orders of the business day, newest first. */
export function useDoneToday(isEnabled: boolean) {
  return useQuery({
    queryKey: [...orderKeys.all(), 'done-today'] as const,
    queryFn: async () => {
      const lists = await Promise.all(
        DONE.map(async (status) =>
          unwrap(await api.GET('/v1/orders', { params: { query: { status, today: true } } })),
        ),
      );
      return lists.flat().sort((a, b) => b.openedAt.localeCompare(a.openedAt));
    },
    enabled: isEnabled,
  });
}
