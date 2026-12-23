import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useSetTables } from '../../api/use-order-actions';
import type { OrderSheetProps } from '../../types';
import { TablePicker } from './table-picker';

const sameSet = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

/** Moves the order to other tables, or joins tables for a bigger party. */
export function TablesSheet({ order, onClose }: OrderSheetProps) {
  const t = useTranslations('order.actions.tables');
  const [tableIds, setTableIds] = useState(order.tableIds);
  const save = useSetTables(order.id);
  const { run } = useMutationFeedback();
  const confirm = async () => {
    if (await run(save.mutateAsync(tableIds), t('done'))) onClose();
  };
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('title')}
      description={t('description')}
      confirmLabel={t('confirm')}
      isDisabled={!tableIds.length || sameSet(tableIds, order.tableIds)}
      isPending={save.isPending}
      onConfirm={confirm}
    >
      <TablePicker current={order.tableIds} value={tableIds} onChange={setTableIds} />
    </ConfirmSheet>
  );
}
