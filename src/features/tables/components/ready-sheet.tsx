import { useTranslations } from 'use-intl';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useMarkTableReady } from '../api/use-floor';
import type { Table } from '../types';

export function ReadySheet({ table, onClose }: { table: Table | null; onClose: () => void }) {
  const t = useTranslations('tables');
  const markReady = useMarkTableReady();
  const feedback = useMutationFeedback();
  const confirm = async () => {
    if (!table) return;
    await feedback.run(markReady.mutateAsync(table.id), t('ready', { name: table.name }));
    onClose();
  };
  return (
    <ConfirmSheet
      isOpen={!!table}
      onClose={onClose}
      title={t('readyTitle', { name: table?.name ?? '' })}
      description={t('readyDescription')}
      confirmLabel={t('markReady')}
      isPending={markReady.isPending}
      onConfirm={confirm}
    />
  );
}
