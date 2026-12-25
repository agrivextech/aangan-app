import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useAskForStock } from '../api/use-requests';
import { askingStore, firstToAsk } from '../lib/ask-from';
import type { Shelf } from '../types';
import { useAmountLines } from './use-amount-lines';

export function useAskForm(shelf: Shelf) {
  const t = useTranslations('stock.requests');
  const amounts = useAmountLines();
  const ask = useAskForStock();
  const { run } = useMutationFeedback();
  const [storeId, setStoreId] = useState(() => askingStore(shelf));
  const [kitchenId, setKitchenId] = useState(() => firstToAsk(shelf));
  const [note, setNote] = useState('');
  const submit = async () => {
    const body = {
      storeId,
      centralKitchenId: kitchenId || undefined,
      note: note.trim() || undefined,
      lines: amounts.quantities,
    };
    if (!(await run(ask.mutateAsync(body), t('asked')))) return;
    amounts.clear();
    setNote('');
  };
  return {
    amounts,
    storeId,
    setStoreId,
    kitchenId,
    setKitchenId,
    note,
    setNote,
    submit,
    isPending: ask.isPending,
  };
}
