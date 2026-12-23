import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { CheckRow } from '@/components/ui/check-row';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { TextField } from '@/components/ui/text-field';
import type { OrderLine } from '@/features/orders';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useLocalName } from '@/i18n/use-local-name';
import { useCancelLine } from '../../api/use-cancel-line';
import { useComplimentary, useEditLine } from '../../api/use-line-actions';
import { isStarted, isUnsent } from '../../lib/line-status';
import { isReason } from '../../lib/reason';
import { ReasonField } from '../actions/reason-field';
import { StepperRow } from '../actions/stepper-row';
import type { PickedLine } from './line-actions';

interface LineSheetProps {
  orderId: string;
  line: OrderLine;
  onClose: () => void;
}

const SHEETS = { edit: EditSheet, complimentary: GiftSheet, cancel: CancelSheet };

export interface PickedLineSheetProps {
  orderId: string;
  picked: PickedLine | null;
  onClose: () => void;
}

/** The sheet for whatever was picked from a line's actions. */
export function LineSheet({ orderId, picked, onClose }: PickedLineSheetProps) {
  if (!picked) return null;
  const { kind, line } = picked;
  const Shown = SHEETS[kind];
  return <Shown key={`${kind}-${line.id}`} orderId={orderId} line={line} onClose={onClose} />;
}

function EditSheet({ orderId, line, onClose }: LineSheetProps) {
  const t = useTranslations('order.lineActions.editDialog');
  const localName = useLocalName();
  const [quantity, setQuantity] = useState(line.quantity);
  const [note, setNote] = useState(line.note ?? '');
  const edit = useEditLine(orderId);
  const { run } = useMutationFeedback();
  const isChanged = quantity !== line.quantity || note.trim() !== (line.note ?? '');
  const confirm = async () => {
    const task = edit.mutateAsync({ itemId: line.id, quantity, note: note.trim() });
    if (await run(task, t('done', { name: localName(line) }))) onClose();
  };
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={localName(line)}
      confirmLabel={t('confirm')}
      isDisabled={!isChanged}
      isPending={edit.isPending}
      onConfirm={confirm}
    >
      <StepperRow label={t('quantity')} value={quantity} onChange={setQuantity} />
      <TextField label={t('note')} value={note} onChange={setNote} />
    </ConfirmSheet>
  );
}

function GiftSheet({ orderId, line, onClose }: LineSheetProps) {
  const t = useTranslations('order.lineActions.giftDialog');
  const localName = useLocalName();
  const [reason, setReason] = useState('');
  const gift = useComplimentary(orderId);
  const { run } = useMutationFeedback();
  const confirm = async () => {
    const task = gift.mutateAsync({ itemId: line.id, reason: reason.trim() });
    if (await run(task, t('done', { name: localName(line) }))) onClose();
  };
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('title', { name: localName(line) })}
      description={t('description')}
      confirmLabel={t('confirm')}
      isDisabled={!isReason(reason)}
      isPending={gift.isPending}
      onConfirm={confirm}
    >
      <TextField
        label={t('reason')}
        placeholder={t('reasonPlaceholder')}
        value={reason}
        onChange={setReason}
      />
    </ConfirmSheet>
  );
}

/** A cooked dish keeps its ingredients used; one not cooked puts them back. */
function CancelSheet({ orderId, line, onClose }: LineSheetProps) {
  const t = useTranslations('order.cancel');
  const localName = useLocalName();
  const [reason, setReason] = useState('');
  const [wasMade, setWasMade] = useState(isStarted(line));
  const cancel = useCancelLine(orderId);
  const { run } = useMutationFeedback();
  const needsReason = !isUnsent(line);
  const confirm = async () => {
    const body = { reason: reason.trim() || undefined, wasMade: needsReason && wasMade };
    const name = localName(line);
    if (await run(cancel.mutateAsync({ itemId: line.id, ...body }), t('done', { name }))) onClose();
  };
  return (
    <ConfirmSheet
      isOpen
      onClose={onClose}
      title={t('title', { name: localName(line) })}
      description={needsReason ? t('sentHint') : t('unsentHint')}
      confirmLabel={t('confirm')}
      keepLabel={t('keep')}
      isDanger
      isDisabled={needsReason && !isReason(reason)}
      isPending={cancel.isPending}
      onConfirm={confirm}
    >
      <ReasonField
        scope="order.cancel"
        isNeeded={needsReason}
        value={reason}
        onChange={setReason}
      />
      {needsReason ? <MadeCheck isMade={wasMade} onChange={setWasMade} /> : null}
    </ConfirmSheet>
  );
}

function MadeCheck({ isMade, onChange }: { isMade: boolean; onChange: (isMade: boolean) => void }) {
  const t = useTranslations('order.cancel');
  return (
    <CheckRow label={t('made')} detail={t('madeHint')} isChecked={isMade} onChange={onChange} />
  );
}
