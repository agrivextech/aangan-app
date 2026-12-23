import { useMutation, useQueryClient } from '@tanstack/react-query';
import { orderKeys } from '@/features/orders';
import { printKotsHere } from '@/features/printing';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

/** Sends a held course to the kitchen. */
export function useFireCourse(orderId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (course: number) =>
      unwrap(
        await api.POST('/v1/orders/{id}/fire', {
          params: { path: { id: orderId } },
          body: { course },
        }),
      ),
    onSuccess: (kots) => {
      printKotsHere(kots);
      return queryClient.invalidateQueries({ queryKey: orderKeys.all() });
    },
  });
}
