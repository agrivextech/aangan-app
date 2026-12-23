import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { QuickPicks } from '@/components/ui/quick-picks';
import { TextField } from '@/components/ui/text-field';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { parseRupees } from '@/lib/format/money-input';
import { useMoveCash } from '../api/use-drawer';
import { MAX_PAISA } from '../lib/limits';
import type { MoveType } from '../types';
import { ActionSheet } from './action-sheet';
import { MoneyField } from './money-field';

const MIN_REASON = 3;
const REASONS = { CASH_IN: ['change', 'topUp'], CASH_OUT: ['bank', 'owner'] } as const;

/** Cash put in or taken out by hand. The reason is kept, so a gap at the count can be traced. */
export function MoveSheet({ type, onClose }: { type: MoveType; onClose: () => void }) {
  const t = useTranslations(`drawer.move.${type}`);
  const move = useMoveCash();
  const { run } = useMutationFeedback();
  const [amountText, setAmountText] = useState('');
  const [reason, setReason] = useState('');
  const amount = parseRupees(amountText) ?? 0;
  const submit = async () => {
    const task = move.mutateAsync({ type, amount, reason: reason.trim() });
    if (await run(task, t('done'))) onClose();
  };
  const picks = REASONS[type].map((key) => {
    const label = t(`reasons.${key}`);
    return { value: label, label };
  });
  return (
    <ActionSheet
      title={t('title')}
      description={t('description')}
      submitLabel={t('submit')}
      isValid={amount > 0 && amount <= MAX_PAISA && reason.trim().length >= MIN_REASON}
      isPending={move.isPending}
      onSubmit={submit}
      onClose={onClose}
    >
      <MoneyField label={t('amount')} value={amountText} onChange={setAmountText} />
      <TextField label={t('reason')} hint={t('reasonHint')} value={reason} onChange={setReason} />
      <QuickPicks picks={picks} onPick={setReason} />
    </ActionSheet>
  );
}
