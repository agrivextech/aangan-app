import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { orderPath } from '@/features/orders';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useMergeOrder } from '../../api/use-order-actions';
import type { OrderSheetProps } from '../../types';
import { OrderPicker } from './order-picker';

/** Folds this order into another one and opens that one. */
export function MergeSheet({ order, onClose }: OrderSheetProps) {
  const t = useTranslations('order.actions.merge');
  const router = useRouter();
  const [targetId, setTargetId] = useState<string | null>(null);
  const merge = useMergeOrder(order.id);
  const { run } = useMutationFeedback();
  const confirm = async () => {
    if (!targetId) return;
    if (await run(merge.mutateAsync(targetId), t('done'))) router.replace(orderPath(targetId));
  };
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('title')}
      description={t('description')}
      confirmLabel={t('confirm')}
      isDisabled={!targetId}
      isPending={merge.isPending}
      onConfirm={confirm}
    >
      <OrderPicker orderId={order.id} value={targetId} onChange={setTargetId} />
    </ConfirmSheet>
  );
}
