import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { Note } from '@/components/ui/note';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useErrorMessage } from '@/i18n/use-error-message';
import { useOutbox } from '@/lib/offline/use-outbox';
import { vault } from '@/lib/storage/secret';
import { useMe } from '../api/use-me';
import { useEndShift } from '../api/use-shift';

/** The everyday way out: back in with a fingerprint. Hidden on phones that cannot lock it. */
export function EndShift() {
  const t = useTranslations('app.shift');
  const [isAsking, setIsAsking] = useState(false);
  const { data: me } = useMe();
  const endShift = useEndShift();
  const { waiting } = useOutbox();
  if (!me || !vault.isAvailable()) return null;
  const person = { name: me.name, business: me.business.name };
  const close = () => {
    setIsAsking(false);
    endShift.reset();
  };
  return (
    <>
      <Button variant="secondary" label={t('button')} onPress={() => setIsAsking(true)} />
      <ConfirmSheet
        isOpen={isAsking}
        onClose={close}
        title={t('title')}
        description={waiting.length ? undefined : t('hint')}
        confirmLabel={t('confirm')}
        isPending={endShift.isPending}
        isDisabled={waiting.length > 0}
        onConfirm={() => endShift.mutate({ person, prompt: t('prompt') })}
      >
        <EndShiftBody
          orders={waiting.filter((item) => item.kind === 'order.fire').length || waiting.length}
          problem={endShift.error}
          isRefused={endShift.data === false}
        />
      </ConfirmSheet>
    </>
  );
}

interface EndShiftBodyProps {
  orders: number;
  problem: Error | null;
  isRefused: boolean;
}

function EndShiftBody({ orders, problem, isRefused }: EndShiftBodyProps) {
  const t = useTranslations('app.shift');
  const errorMessage = useErrorMessage();
  if (orders) return <Txt>{t('waiting', { count: orders })}</Txt>;
  return (
    <Stack gap={3}>
      <Note text={t('own')} />
      {problem || isRefused ? (
        <Txt tone="danger" accessibilityLiveRegion="polite">
          {problem ? errorMessage(problem) : t('notKept')}
        </Txt>
      ) : null}
    </Stack>
  );
}
