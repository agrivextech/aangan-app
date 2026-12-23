import type { ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { Stack } from '@/components/ui/stack';

export interface AdjustSheetProps {
  title: string;
  description?: string;
  onClose: () => void;
  /** Shown only when something is set, to take it off the bill. */
  onRemove?: () => void;
  removeLabel?: string;
  onApply: () => void;
  isValid: boolean;
  children: ReactNode;
}

/** One frame for every change to the bill: apply it, or take it off. */
export function AdjustSheet(props: AdjustSheetProps) {
  const t = useTranslations('billing.adjust');
  const { title, description, onClose, onRemove, removeLabel, onApply, isValid, children } = props;
  return (
    <Sheet
      isOpen
      onClose={onClose}
      title={title}
      description={description}
      footer={
        <>
          {onRemove ? (
            <Button
              isWide
              variant="secondary"
              size="lg"
              label={removeLabel ?? ''}
              onPress={onRemove}
            />
          ) : null}
          <Button isWide size="lg" label={t('apply')} isDisabled={!isValid} onPress={onApply} />
        </>
      }
    >
      <Stack gap={4}>{children}</Stack>
    </Sheet>
  );
}
