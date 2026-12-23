import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';
import { livePoll } from '@/lib/realtime/connection';

const REFRESH_MS = 30_000;
export const bookingKeys = { all: () => ['booking-requests'] as const };

/** Tables asked for on the café's web page that nobody has answered. */
export function useBookingRequests(isEnabled = true) {
  return useQuery({
    queryKey: bookingKeys.all(),
    queryFn: async () => unwrap(await api.GET('/v1/reservations/requests')),
    refetchInterval: livePoll(REFRESH_MS),
    enabled: isEnabled,
  });
}

type Answer = components['schemas']['ReservationStatusDto'] & { id: string };

export function useAnswerBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...body }: Answer) =>
      unwrap(await api.POST('/v1/reservations/{id}/status', { params: { path: { id } }, body })),
    onSettled: () => queryClient.invalidateQueries({ queryKey: bookingKeys.all() }),
  });
}
