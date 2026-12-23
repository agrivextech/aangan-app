import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { TextField } from '@/components/ui/text-field';
import { useMove } from '../hooks/use-move';
import type { BookingEnding } from '../lib/booking-status';
import type { Booking } from '../types';

export interface EndingSheetProps {
  booking: Booking;
  ending: BookingEnding;
  onClose: () => void;
}

/** A guest who booked online follows the booking on their phone, so they can be told why. */
export function EndingSheet({ booking, ending, onClose }: EndingSheetProps) {
  const t = useTranslations('bookings');
  const [reason, setReason] = useState('');
  const { move, isPending } = useMove(booking);
  const confirm = async () => {
    if (await move(ending, reason.trim() || undefined)) onClose();
  };
  return (
    <ConfirmSheet
      isOpen
      isDanger
      onClose={onClose}
      title={t(`confirm.${ending}`, { name: booking.guestName })}
      description={t('confirmDescription')}
      confirmLabel={t(`move.${ending}`)}
      isPending={isPending}
      onConfirm={confirm}
    >
      {booking.isOnline && ending === 'CANCELLED' ? (
        <TextField
          label={t('cancelReason')}
          hint={t('cancelReasonHint')}
          value={reason}
          onChange={setReason}
        />
      ) : null}
    </ConfirmSheet>
  );
}
