import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import type { KitchenLineStatus, Kot } from '../types';
import { kitchenKeys } from './keys';

/** Every kitchen change refreshes both lists, so a ticket moves between them at once. */
function useKitchenMutation<T>(mutationFn: (input: T) => Promise<Kot>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: kitchenKeys.all() }),
  });
}

export function useBumpTicket() {
  return useKitchenMutation(async (id: string) =>
    unwrap(await api.POST('/v1/kitchen/tickets/{id}/bump', { params: { path: { id } } })),
  );
}

export function useRecallTicket() {
  return useKitchenMutation(async (id: string) =>
    unwrap(await api.POST('/v1/kitchen/tickets/{id}/recall', { params: { path: { id } } })),
  );
}

export function useLineStatus() {
  return useKitchenMutation(async ({ id, status }: { id: string; status: KitchenLineStatus }) =>
    unwrap(
      await api.PUT('/v1/kitchen/items/{id}/status', {
        params: { path: { id } },
        body: { status },
      }),
    ),
  );
}
