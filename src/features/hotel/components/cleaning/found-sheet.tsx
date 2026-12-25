import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { TextField } from '@/components/ui/text-field';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { kathmanduToday } from '@/lib/format/kathmandu-time';
import { useAddLostItem } from '../../api/use-house';
import type { CleaningRoom } from '../../types';

const SHORTEST = 2;

export interface FoundSheetProps {
  room: Pick<CleaningRoom, 'roomId' | 'number'>;
  onClose: () => void;
}

/** Something a guest left behind. The API works out who had the room. */
export function FoundSheet({ room, onClose }: FoundSheetProps) {
  const t = useTranslations('hotel.lost');
  const [what, setWhat] = useState('');
  const [keptAt, setKeptAt] = useState('');
  const add = useAddLostItem();
  const { run } = useMutationFeedback();
  const submit = async () => {
    const item = { what: what.trim(), keptAt: keptAt.trim() || undefined };
    const task = add.mutateAsync({ ...item, roomId: room.roomId, foundOn: kathmanduToday() });
    if (await run(task, t('added'))) onClose();
  };
  return (
    <Sheet
      isOpen
      onClose={onClose}
      title={t('inRoom', { room: room.number })}
      description={t('addAbout')}
      footer={
        <Button
          isWide
          label={t('submit')}
          isDisabled={what.trim().length < SHORTEST}
          isLoading={add.isPending}
          onPress={() => void submit()}
        />
      }
    >
      <TextField label={t('what')} placeholder={t('whatExample')} value={what} onChange={setWhat} />
      <TextField
        isOptional
        label={t('keptAt')}
        placeholder={t('keptAtExample')}
        maxLength={80}
        value={keptAt}
        onChange={setKeptAt}
      />
    </Sheet>
  );
}
