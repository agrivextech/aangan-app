import { useTranslations } from 'use-intl';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useMoveBooking } from '../api/use-bookings';
import type { Booking, BookingMove } from '../types';

/** Moves a booking on and says so; resolves to whether it worked. */
export function useMove(booking: Booking) {
  const t = useTranslations('bookings.moved');
  const mutation = useMoveBooking();
  const { run } = useMutationFeedback();
  const move = (status: BookingMove, reason?: string) =>
    run(
      mutation.mutateAsync({ id: booking.id, status, reason }),
      t(status, { name: booking.guestName }),
    );
  return { move, isPending: mutation.isPending };
}
