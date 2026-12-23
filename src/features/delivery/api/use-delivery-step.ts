import { useMutation, useQueryClient } from '@tanstack/react-query';
import { orderKeys } from '@/features/orders';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import type { DeliveryStep } from '../types';

export function useDeliveryStep() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, ...body }: DeliveryStep & { orderId: string }) =>
      unwrap(
        await api.POST('/v1/orders/{id}/delivery', { params: { path: { id: orderId } }, body }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: orderKeys.all() }),
  });
}
