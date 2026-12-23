import { useMutation, useQueryClient } from '@tanstack/react-query';
import { orderKeys } from '@/features/orders';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

export interface CancelLineInput {
  itemId: string;
  reason?: string;
  /** Already cooked, so what went into it is written off as waste. */
  wasMade: boolean;
}

export function useCancelLine(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ itemId, ...body }: CancelLineInput) =>
      unwrap(
        await api.POST('/v1/orders/{orderId}/items/{itemId}/cancel', {
          params: { path: { orderId, itemId } },
          body,
        }),
      ),
    onSuccess: (order) => {
      queryClient.setQueryData(orderKeys.detail(orderId), order);
      return queryClient.invalidateQueries({ queryKey: orderKeys.open() });
    },
  });
}
