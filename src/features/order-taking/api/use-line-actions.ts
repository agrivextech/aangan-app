import { useMutation, useQueryClient } from '@tanstack/react-query';
import { orderKeys } from '@/features/orders';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

interface LineEdit {
  itemId: string;
  quantity?: number;
  note?: string;
}

function useLineMutation<Input>(orderId: string, run: (input: Input) => Promise<unknown>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSuccess: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: orderKeys.detail(orderId) }),
        client.invalidateQueries({ queryKey: orderKeys.open() }),
      ]),
  });
}

/** Lines the kitchen has not started can still change. */
export function useEditLine(orderId: string) {
  return useLineMutation(orderId, async ({ itemId, ...body }: LineEdit) =>
    unwrap(
      await api.PATCH('/v1/orders/{orderId}/items/{itemId}', {
        params: { path: { orderId, itemId } },
        body,
      }),
    ),
  );
}

export function useComplimentary(orderId: string) {
  return useLineMutation(orderId, async ({ itemId, reason }: { itemId: string; reason: string }) =>
    unwrap(
      await api.POST('/v1/orders/{orderId}/items/{itemId}/complimentary', {
        params: { path: { orderId, itemId } },
        body: { reason },
      }),
    ),
  );
}
