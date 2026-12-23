import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import type { PurchaseInput } from '../types';
import { shelfKeys } from './keys';

const LIMIT = 100;

/** Orders placed with suppliers that still have goods to come. */
export function useExpectedOrders() {
  return useQuery({
    queryKey: shelfKeys.orders(),
    queryFn: async () => {
      const pages = await Promise.all(
        (['PARTIALLY_RECEIVED', 'SENT'] as const).map(async (status) =>
          unwrap(
            await api.GET('/v1/purchase-orders', {
              params: { query: { status, page: 1, limit: LIMIT } },
            }),
          ),
        ),
      );
      return pages.flatMap((page) => page.data);
    },
  });
}

export function useReceiveOrder() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (body: PurchaseInput) => unwrap(await api.POST('/v1/purchases', { body })),
    onSuccess: () => client.invalidateQueries({ queryKey: shelfKeys.orders() }),
  });
}
