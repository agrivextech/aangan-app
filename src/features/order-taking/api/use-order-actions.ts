import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import { type Order, orderKeys } from '@/features/orders';
import { FLOOR_KEY } from '@/features/tables';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

/** Saves what came back and refreshes the lists and floor that show it. */
function refresh(client: QueryClient, order: Order) {
  client.setQueryData(orderKeys.detail(order.id), order);
  return Promise.all([
    client.invalidateQueries({ queryKey: orderKeys.open() }),
    client.invalidateQueries({ queryKey: FLOOR_KEY }),
  ]);
}

function useOrderMutation<Input>(run: (input: Input) => Promise<Order>) {
  const client = useQueryClient();
  return useMutation({ mutationFn: run, onSuccess: (order) => refresh(client, order) });
}

const path = (id: string) => ({ params: { path: { id } } });

export function useSetTables(orderId: string) {
  return useOrderMutation(async (tableIds: string[]) =>
    unwrap(await api.PUT('/v1/orders/{id}/tables', { ...path(orderId), body: { tableIds } })),
  );
}

export function useUpdateOrder(orderId: string) {
  return useOrderMutation(async (body: { guests?: number; note?: string }) =>
    unwrap(await api.PATCH('/v1/orders/{id}', { ...path(orderId), body })),
  );
}

export function useCancelOrder(orderId: string) {
  return useOrderMutation(async (body: { reason?: string; madeItemIds: string[] }) =>
    unwrap(await api.POST('/v1/orders/{id}/cancel', { ...path(orderId), body })),
  );
}

/** Returns the order that now holds everything. */
export function useMergeOrder(orderId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (targetOrderId: string) =>
      unwrap(
        await api.POST('/v1/orders/{id}/merge', { ...path(orderId), body: { targetOrderId } }),
      ),
    onSuccess: (target) => {
      void client.invalidateQueries({ queryKey: orderKeys.detail(orderId) });
      return refresh(client, target);
    },
  });
}

export function useMoveItems(orderId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (body: { targetOrderId: string; itemIds: string[] }) =>
      unwrap(await api.POST('/v1/orders/{id}/move-items', { ...path(orderId), body })),
    onSuccess: (order, { targetOrderId }) => {
      void client.invalidateQueries({ queryKey: orderKeys.detail(targetOrderId) });
      return refresh(client, order);
    },
  });
}

export function useReprintKot() {
  return useMutation({
    mutationFn: async (kotId: string) =>
      unwrap(await api.POST('/v1/kitchen/tickets/{id}/reprint', path(kotId))),
  });
}
