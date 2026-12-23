import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { TextField } from '@/components/ui/text-field';
import type { Order } from '@/features/orders';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useDeliveryStep } from '../api/use-delivery-step';

export interface DeliverySheetProps {
  order: Order;
  onClose: () => void;
}

/** The reason goes on the audit log, so a manager can see why runs come back. */
export function FailSheet({ order, onClose }: DeliverySheetProps) {
  const t = useTranslations('delivery.fail');
  const step = useDeliveryStep();
  const { run } = useMutationFeedback();
  const [reason, setReason] = useState('');
  const { id: orderId, number } = order;
  const confirm = async () => {
    const task = step.mutateAsync({
      orderId,
      status: 'FAILED',
      reason: reason.trim() || undefined,
    });
    if (await run(task, t('done', { number }))) onClose();
  };
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('title', { number })}
      description={t('hint')}
      confirmLabel={t('confirm')}
      isDanger
      isPending={step.isPending}
      onConfirm={confirm}
    >
      <TextField
        isOptional
        label={t('reason')}
        placeholder={t('reasonPlaceholder')}
        value={reason}
        onChange={setReason}
      />
    </ConfirmSheet>
  );
}
