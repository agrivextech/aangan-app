import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { TextField } from '@/components/ui/text-field';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useUpdateOrder } from '../../api/use-order-actions';
import type { OrderSheetProps } from '../../types';
import { StepperRow } from './stepper-row';

const MAX_GUESTS = 500;
const MAX_NOTE = 300;

/** How many are eating and a note for the whole order. */
export function DetailsSheet({ order, onClose }: OrderSheetProps) {
  const t = useTranslations('order.actions.details');
  const [guests, setGuests] = useState(order.guests ?? 1);
  const [note, setNote] = useState(order.note ?? '');
  const update = useUpdateOrder(order.id);
  const { run } = useMutationFeedback();
  const confirm = async () => {
    if (await run(update.mutateAsync({ guests, note: note.trim() }), t('done'))) onClose();
  };
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('title')}
      confirmLabel={t('confirm')}
      isPending={update.isPending}
      onConfirm={confirm}
    >
      <StepperRow label={t('guests')} value={guests} max={MAX_GUESTS} onChange={setGuests} />
      <TextField
        label={t('note')}
        placeholder={t('notePlaceholder')}
        value={note}
        maxLength={MAX_NOTE}
        onChange={setNote}
      />
    </ConfirmSheet>
  );
}
