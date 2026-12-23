import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { Section } from '@/components/ui/section';
import { liveLines } from '@/features/orders';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useMoveItems } from '../../api/use-order-actions';
import type { OrderSheetProps } from '../../types';
import { LineChecks } from './line-checks';
import { OrderPicker } from './order-picker';

/** Sends some lines to another open order, such as a guest who changed tables. */
export function MoveItemsSheet({ order, onClose }: OrderSheetProps) {
  const t = useTranslations('order.actions.move');
  const [itemIds, setItemIds] = useState<string[]>([]);
  const [targetId, setTargetId] = useState<string | null>(null);
  const move = useMoveItems(order.id);
  const { run } = useMutationFeedback();
  const confirm = async () => {
    if (!targetId) return;
    const task = move.mutateAsync({ targetOrderId: targetId, itemIds });
    if (await run(task, t('done', { count: itemIds.length }))) onClose();
  };
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('title')}
      description={t('description')}
      confirmLabel={t('confirm')}
      isDisabled={!targetId || !itemIds.length}
      isPending={move.isPending}
      onConfirm={confirm}
    >
      <LineChecks
        label={t('which')}
        lines={liveLines(order)}
        value={itemIds}
        onChange={setItemIds}
      />
      <Section title={t('to')}>
        <OrderPicker orderId={order.id} value={targetId} onChange={setTargetId} />
      </Section>
    </ConfirmSheet>
  );
}
