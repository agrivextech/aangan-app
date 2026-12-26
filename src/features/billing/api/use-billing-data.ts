import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useModules, usePart } from '@/features/auth';
import { api } from '@/lib/api/client';
import { isMethodUsed } from '@/lib/modules';
import { unwrap } from '@/lib/api/unwrap';
import { type Adjustments, previewBody } from '../lib/adjustments';
import { usableMethods } from '../lib/tenders';
import { billKeys } from './keys';

const METHODS_STALE_MS = 5 * 60_000;

export function usePaymentMethods() {
  const { data: modules } = useModules();
  return useQuery({
    queryKey: billKeys.methods(),
    queryFn: async () => usableMethods(unwrap(await api.GET('/v1/payment-methods'))),
    staleTime: METHODS_STALE_MS,
    select: (methods) => methods.filter(({ type }) => isMethodUsed(modules, type)),
  });
}

/** Totals as the API will issue them; the last good preview stays up while a new one loads. */
export function useBillPreview(orderId: string, adjustments: Adjustments, isEnabled: boolean) {
  const body = previewBody(adjustments);
  return useQuery({
    queryKey: billKeys.preview(orderId, body),
    queryFn: async () =>
      unwrap(
        await api.POST('/v1/orders/{id}/bill-preview', { params: { path: { id: orderId } }, body }),
      ),
    enabled: isEnabled,
    placeholderData: keepPreviousData,
    retry: false,
  });
}

/** Booking deposits that can pay a bill here. */
export function useHeldDeposits() {
  const part = usePart('RESERVATIONS');
  return part.only(
    useQuery({
      enabled: part.isOn,
      queryKey: billKeys.deposits(),
      queryFn: async () => unwrap(await api.GET('/v1/reservations/deposits')),
    }),
  );
}

/** Hotel guests whose room a bill can go on; empty where there is no hotel. */
export function useRoomGuests() {
  const part = usePart('GUEST_BILLS');
  return part.only(
    useQuery({
      enabled: part.isOn,
      queryKey: billKeys.rooms(),
      queryFn: async () => unwrap(await api.GET('/v1/hotel/room-guests')),
    }),
  );
}

/** Issued bills on the order; one still unpaid is what the till collects on. */
export function useOrderBills(orderId: string) {
  return useQuery({
    queryKey: billKeys.forOrder(orderId),
    queryFn: async () =>
      unwrap(await api.GET('/v1/bills', { params: { query: { orderId, status: 'ISSUED' } } })).data,
  });
}
