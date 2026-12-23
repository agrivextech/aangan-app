import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { TextField } from '@/components/ui/text-field';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useCloseDrawer } from '../api/use-drawer';
import { type NoteCounts, totalOf } from '../lib/denominations';
import type { Drawer } from '../types';
import { ActionSheet } from './action-sheet';
import { NoteCounter } from './note-counter';

export interface CloseSheetProps {
  drawer: Drawer;
  onClosed: (drawer: Drawer) => void;
  onClose: () => void;
}

/** The blind count: what is in the drawer, without seeing what should be. */
export function CloseSheet({ drawer, onClosed, onClose }: CloseSheetProps) {
  const t = useTranslations('drawer.close');
  const close = useCloseDrawer();
  const { onError } = useMutationFeedback();
  const [counts, setCounts] = useState<NoteCounts>({});
  const [note, setNote] = useState('');
  const body = { countedCash: totalOf(counts), note: note.trim() || undefined };
  return (
    <ActionSheet
      title={t('title')}
      description={t('description')}
      submitLabel={t('submit')}
      isPending={close.isPending}
      onSubmit={() => close.mutate({ id: drawer.id, body }, { onSuccess: onClosed, onError })}
      onClose={onClose}
    >
      <NoteCounter counts={counts} onChange={setCounts} />
      <TextField label={t('noteLabel')} isOptional value={note} onChange={setNote} />
    </ActionSheet>
  );
}
