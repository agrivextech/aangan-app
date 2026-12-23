import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { Row } from '@/components/ui/stack';
import { TextField } from '@/components/ui/text-field';

export interface ReasonSheetProps {
  title: string;
  confirmLabel: string;
  /** The usual reasons, one tap each. */
  reasons: string[];
  isOpen: boolean;
  onClose: () => void;
  isPending: boolean;
  onConfirm: (reason: string) => void;
}

/** Turning a guest down. They are shown why, so a reason is always needed. */
export function ReasonSheet(props: ReasonSheetProps) {
  const t = useTranslations('guestRequests.reject');
  const [reason, setReason] = useState('');
  return (
    <Sheet
      isOpen={props.isOpen}
      onClose={props.onClose}
      title={props.title}
      footer={
        <Button
          isWide
          variant="danger"
          label={props.confirmLabel}
          isDisabled={!reason.trim()}
          isLoading={props.isPending}
          onPress={() => props.onConfirm(reason.trim())}
        />
      }
    >
      <Row gap={2} isWrapped>
        {props.reasons.map((usual) => (
          <Button
            key={usual}
            size="sm"
            variant="secondary"
            label={usual}
            onPress={() => setReason(usual)}
          />
        ))}
      </Row>
      <TextField label={t('reason')} value={reason} onChange={setReason} />
    </Sheet>
  );
}
