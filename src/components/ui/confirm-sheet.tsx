import type { ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from './button';
import { Sheet } from './sheet';

export interface ConfirmSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  confirmLabel: string;
  /** Named for what stays, when a plain Cancel would read like the action itself. */
  keepLabel?: string;
  isDanger?: boolean;
  isPending?: boolean;
  isDisabled?: boolean;
  onConfirm: () => void;
  /** Anything to fill in first, such as a reason. */
  children?: ReactNode;
}

/** Asks once before something that is hard to undo. The confirm button names the action. */
export function ConfirmSheet(props: ConfirmSheetProps) {
  const t = useTranslations('common');
  return (
    <Sheet
      isOpen={props.isOpen}
      onClose={props.onClose}
      title={props.title}
      description={props.description}
      footer={
        <>
          <Button
            isWide
            variant="secondary"
            label={props.keepLabel ?? t('cancel')}
            onPress={props.onClose}
          />
          <Button
            isWide
            variant={props.isDanger ? 'danger' : 'primary'}
            label={props.confirmLabel}
            isLoading={props.isPending}
            isDisabled={props.isDisabled}
            onPress={props.onConfirm}
          />
        </>
      }
    >
      {props.children}
    </Sheet>
  );
}
