import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useSubmitCount } from '../api/use-shelf';
import { countLines, type CountEntry } from '../lib/bottle-count';
import type { ShelfItem } from '../types';

export function useCountForm(storeId: string, items: ShelfItem[]) {
  const t = useTranslations('stock.count');
  const save = useSubmitCount();
  const { run } = useMutationFeedback();
  const [entries, setEntries] = useState<Record<string, CountEntry>>({});
  const counted = countLines(items, entries);
  const lines = counted.filter((line) => line !== null);
  return {
    entries,
    setEntry: (id: string, entry: CountEntry) => setEntries((now) => ({ ...now, [id]: entry })),
    filled: counted.length,
    isReadable: lines.length === counted.length,
    isPending: save.isPending,
    submit: async () => {
      if (await run(save.mutateAsync({ storeId, lines }), t('sent'))) setEntries({});
    },
  };
}
