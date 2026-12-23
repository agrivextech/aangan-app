import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import type { NotePreset } from '@/features/menu';
import type { CartLine } from '@/features/orders';
import { useLocalName } from '@/i18n/use-local-name';
import { NoteField } from '../item/note-field';

export interface NoteSheetProps {
  line: CartLine | null;
  presets: NotePreset[];
  onSave: (clientId: string, note: string) => void;
  onClose: () => void;
}

export function NoteSheet({ line, ...rest }: NoteSheetProps) {
  return line ? <LineNoteSheet key={line.clientId} line={line} {...rest} /> : null;
}

function LineNoteSheet(props: NoteSheetProps & { line: CartLine }) {
  const { line, presets, onSave, onClose } = props;
  const t = useTranslations('order.ticket');
  const localName = useLocalName();
  const [note, setNote] = useState(line.note ?? '');
  const save = () => {
    onSave(line.clientId, note);
    onClose();
  };
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('noteFor', { name: localName(line) })}
      confirmLabel={t('saveNote')}
      onConfirm={save}
    >
      <NoteField value={note} onChange={setNote} presets={presets} />
    </ConfirmSheet>
  );
}
