import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { TextField } from '@/components/ui/text-field';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { formatMoney } from '@/lib/format/money';
import { useKeepDeposit } from '../api/use-bookings';
import type { Booking } from '../types';

const MIN_REASON = 3;

export interface KeepDepositSheetProps {
  booking: Booking;
  onClose: () => void;
}

/** The guest did not come and the café keeps the money; the reason stays on record. */
export function KeepDepositSheet({ booking, onClose }: KeepDepositSheetProps) {
  const t = useTranslations('bookings.deposit.keep');
  const [reason, setReason] = useState('');
  const keep = useKeepDeposit();
  const { run } = useMutationFeedback();
  const amount = formatMoney(booking.depositLeft);
  const confirm = async () => {
    const task = keep.mutateAsync({ id: booking.id, reason: reason.trim() });
    if (await run(task, t('done', { amount }))) onClose();
  };
  return (
    <ConfirmSheet
      isOpen
      isDanger
      onClose={onClose}
      title={t('title', { amount })}
      description={t('description', { name: booking.guestName })}
      confirmLabel={t('submit')}
      isDisabled={reason.trim().length < MIN_REASON}
      isPending={keep.isPending}
      onConfirm={confirm}
    >
      <TextField label={t('reason')} value={reason} onChange={setReason} />
    </ConfirmSheet>
  );
}
