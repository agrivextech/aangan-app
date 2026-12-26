import { useQuery } from '@tanstack/react-query';
import { usePart } from '@/features/auth';
import { LIVE_REFRESH_MS, orderKeys } from '@/features/orders';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { livePoll } from '@/lib/realtime/connection';

const STAFF_STALE_MS = 5 * 60_000;

export function useDeliveryBoard() {
  return useQuery({
    queryKey: orderKeys.deliveries(),
    queryFn: async () => unwrap(await api.GET('/v1/orders/deliveries')),
    refetchInterval: livePoll(LIVE_REFRESH_MS),
  });
}

export function useRiders() {
  const part = usePart('DELIVERY');
  return part.only(
    useQuery({
      enabled: part.isOn,
      queryKey: ['riders'] as const,
      queryFn: async () => unwrap(await api.GET('/v1/orders/riders')),
      staleTime: STAFF_STALE_MS,
    }),
  );
}

/** All partners, so old orders still show who brought them. */
export function useDeliveryPartners() {
  const part = usePart('DELIVERY');
  return part.only(
    useQuery({
      enabled: part.isOn,
      queryKey: ['delivery-partners'] as const,
      queryFn: async () => unwrap(await api.GET('/v1/delivery-partners')),
      staleTime: STAFF_STALE_MS,
    }),
  );
}

export function usePartnerName(partnerId: string | null | undefined): string | null {
  const { data = [] } = useDeliveryPartners();
  return data.find((partner) => partner.id === partnerId)?.name ?? null;
}

export function useRiderName(riderId: string | null | undefined): string | null {
  const { data = [] } = useRiders();
  return data.find((rider) => rider.id === riderId)?.name ?? null;
}
