import type { ReactNode } from 'react';
import { ScreenFooter } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { ScrollBody } from '@/components/ui/scroll-body';

export interface ShelfPageProps {
  children: ReactNode;
  /** The button that sends it off, always in reach. */
  submitLabel: string;
  isValid: boolean;
  isPending: boolean;
  onSubmit: () => Promise<void>;
  /** Said beside the button, such as how far a count is. */
  status?: ReactNode;
}

export function ShelfPage(props: ShelfPageProps) {
  const { children, submitLabel, isValid, isPending, onSubmit, status } = props;
  return (
    <>
      <ScrollBody>{children}</ScrollBody>
      <ScreenFooter>
        {status}
        <Button
          size="lg"
          label={submitLabel}
          isDisabled={!isValid}
          isLoading={isPending}
          onPress={() => void onSubmit()}
        />
      </ScreenFooter>
    </>
  );
}
