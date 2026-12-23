import { useMutation, useQueryClient } from '@tanstack/react-query';
import { posMenuKeys } from '@/features/menu';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

/** Tills read the same menu, so it is fetched again after every change. */
function useSupplyMutation<T>(mutationFn: (input: T) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: posMenuKeys.all() }),
  });
}

/** How many more can be sold today; null takes the limit off. */
export function useSetLeft() {
  return useSupplyMutation(async ({ itemId, left }: { itemId: string; left: number | null }) =>
    unwrap(
      await api.PUT('/v1/menu/branch-items/{itemId}/left', {
        params: { path: { itemId } },
        body: { left },
      }),
    ),
  );
}

export function useSetSoldOut() {
  return useSupplyMutation(async ({ itemId, soldOut }: { itemId: string; soldOut: boolean }) =>
    unwrap(
      await api.PUT('/v1/menu/branch-items/{itemId}/sold-out', {
        params: { path: { itemId } },
        body: { soldOut },
      }),
    ),
  );
}
