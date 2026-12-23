import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { Stack } from '@/components/ui/stack';

export interface ActionSheetProps {
  title: string;
  description: string;
  submitLabel: string;
  isValid?: boolean;
  isPending: boolean;
  onSubmit: () => unknown;
  onClose: () => void;
  children: ReactNode;
}

/** One frame for everything done with the drawer: fields, then one button. */
export function ActionSheet(props: ActionSheetProps) {
  const { title, description, submitLabel, isValid = true, isPending, children } = props;
  return (
    <Sheet
      isOpen
      onClose={props.onClose}
      title={title}
      description={description}
      footer={
        <Button
          size="lg"
          isWide
          label={submitLabel}
          isDisabled={!isValid}
          isLoading={isPending}
          onPress={() => void props.onSubmit()}
        />
      }
    >
      <Stack gap={4}>{children}</Stack>
    </Sheet>
  );
}
