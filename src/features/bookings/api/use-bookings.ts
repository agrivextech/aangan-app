import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { billKeys } from '@/features/billing';
import { FLOOR_KEY } from '@/features/tables';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { livePoll } from '@/lib/realtime/connection';
import type { Booking, BookingBody, BookingMove, DepositInput } from '../types';
import { bookingKeys } from './keys';

const REFRESH_MS = 60_000;

/** One Kathmandu day, or every booking whose deposit is still held. */
export type BookingsQuery = { date: string } | { hasDeposit: true };

/** Always read again on opening: a deposit may just have paid a bill. */
export function useBookings(query: BookingsQuery) {
  return useQuery({
    queryKey: bookingKeys.list(query),
    queryFn: async () => unwrap(await api.GET('/v1/reservations', { params: { query } })),
    refetchInterval: livePoll(REFRESH_MS),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
}

/** Bookings hold tables and deposits, so the floor and the checkout read again too. */
function useRefreshBookings() {
  const client = useQueryClient();
  const keys = [bookingKeys.all(), FLOOR_KEY, billKeys.deposits()];
  return () => Promise.all(keys.map((queryKey) => client.invalidateQueries({ queryKey })));
}

export function useSaveBooking() {
  const onSuccess = useRefreshBookings();
  return useMutation({
    mutationFn: async ({ id, body }: { id?: string; body: BookingBody }) =>
      id
        ? unwrap(await api.PATCH('/v1/reservations/{id}', { params: { path: { id } }, body }))
        : unwrap(
            await api.POST('/v1/reservations', {
              body: { ...body, tableId: body.tableId ?? undefined, note: body.note ?? undefined },
            }),
          ),
    onSuccess,
  });
}

export function useMoveBooking() {
  const onSuccess = useRefreshBookings();
  return useMutation({
    mutationFn: async ({ id, ...body }: { id: string; status: BookingMove; reason?: string }) =>
      unwrap(await api.POST('/v1/reservations/{id}/status', { params: { path: { id } }, body })),
    onSuccess,
  });
}

/** Puts the guests at a table, which may not be the one they booked. */
export function useSeatBooking() {
  const onSettled = useRefreshBookings();
  return useMutation({
    mutationFn: async ({ booking, tableId }: { booking: Booking; tableId: string }) => {
      const params = { path: { id: booking.id } };
      const { durationMinutes } = booking;
      unwrap(
        await api.PATCH('/v1/reservations/{id}', { params, body: { tableId, durationMinutes } }),
      );
      const body = { status: 'SEATED' as const };
      return unwrap(await api.POST('/v1/reservations/{id}/status', { params, body }));
    },
    onSettled,
  });
}

export interface MoveDepositArgs {
  id: string;
  kind: 'take' | 'return';
  body: DepositInput;
}

/** Takes a deposit from the guest, or hands one back. */
export function useMoveDeposit() {
  const onSuccess = useRefreshBookings();
  return useMutation({
    mutationFn: async ({ id, kind, body }: MoveDepositArgs) => {
      const init = { params: { path: { id } }, body };
      return kind === 'take'
        ? unwrap(await api.POST('/v1/reservations/{id}/deposit', init))
        : unwrap(await api.POST('/v1/reservations/{id}/deposit/return', init));
    },
    onSuccess,
  });
}

export function useKeepDeposit() {
  const onSuccess = useRefreshBookings();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) =>
      unwrap(
        await api.POST('/v1/reservations/{id}/deposit/keep', {
          params: { path: { id } },
          body: { reason },
        }),
      ),
    onSuccess,
  });
}
