import { useMutation, useQueryClient } from '@tanstack/react-query';
import { orderKeys } from '@/features/orders';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

function useOrderAction<T>(send: (input: T) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSettled: () => queryClient.invalidateQueries({ queryKey: orderKeys.all() }),
  });
}

/** Opens a guest's QR order and sends it to the kitchen. */
export function useAcceptOrder() {
  return useOrderAction(async (id: string) =>
    unwrap(await api.POST('/v1/orders/{id}/accept', { params: { path: { id } } })),
  );
}

export function useRejectOrder() {
  return useOrderAction(async ({ id, reason }: { id: string; reason: string }) =>
    unwrap(
      await api.POST('/v1/orders/{id}/reject', { params: { path: { id } }, body: { reason } }),
    ),
  );
}
