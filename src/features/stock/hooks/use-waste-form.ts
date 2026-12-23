import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useRecordWaste } from '../api/use-shelf';
import type { Shelf, WasteInput } from '../types';
import { useAmountLines } from './use-amount-lines';

type Kind = NonNullable<WasteInput['kind']>;
const MIN_NOTE = 3;

export function useWasteForm(shelf: Shelf) {
  const t = useTranslations('stock.waste');
  const amounts = useAmountLines();
  const record = useRecordWaste();
  const { run } = useMutationFeedback();
  const [storeId, setStoreId] = useState(shelf.stores[0]?.id ?? '');
  const [kind, setKind] = useState<Kind>('SPOILED');
  const [note, setNote] = useState('');
  const reason = note.trim();
  const isExplained = reason.length >= MIN_NOTE || (kind !== 'OTHER' && !reason);
  const submit = async () => {
    const body = { storeId, kind, reason: reason || undefined, lines: amounts.quantities };
    if (!(await run(record.mutateAsync(body), t('done')))) return;
    amounts.clear();
    setNote('');
  };
  return {
    ...{ amounts, storeId, setStoreId, kind, setKind, note, setNote, submit },
    isValid: amounts.isValid && isExplained,
    isPending: record.isPending,
  };
}
