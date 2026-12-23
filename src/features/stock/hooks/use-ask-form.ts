import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useAskForStock } from '../api/use-requests';
import type { Shelf } from '../types';
import { useAmountLines } from './use-amount-lines';

/** The default store is the one that sends, so the asking starts from another. */
const askingStore = ({ stores }: Shelf) =>
  (stores.find((store) => !store.isDefault) ?? stores[0])?.id ?? '';

export function useAskForm(shelf: Shelf) {
  const t = useTranslations('stock.requests');
  const amounts = useAmountLines();
  const ask = useAskForStock();
  const { run } = useMutationFeedback();
  const [storeId, setStoreId] = useState(() => askingStore(shelf));
  const [note, setNote] = useState('');
  const submit = async () => {
    const body = { storeId, note: note.trim() || undefined, lines: amounts.quantities };
    if (!(await run(ask.mutateAsync(body), t('asked')))) return;
    amounts.clear();
    setNote('');
  };
  return { amounts, storeId, setStoreId, note, setNote, submit, isPending: ask.isPending };
}
