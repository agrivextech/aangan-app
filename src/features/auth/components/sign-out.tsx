import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { ConfirmSheet } from '@/components/ui/confirm-sheet';
import { useOutbox } from '@/lib/offline/use-outbox';
import { useSignOut } from '../api/use-sign-in';

/** Warns first when orders on this phone have not been sent. */
export function SignOut({ label }: { label?: string }) {
  const t = useTranslations('app.account');
  const [isAsking, setIsAsking] = useState(false);
  const signOut = useSignOut();
  const { waiting } = useOutbox();
  const orders = waiting.filter((item) => item.kind === 'order.fire').length;
  return (
    <>
      <Button variant="secondary" label={label ?? t('signOut')} onPress={() => setIsAsking(true)} />
      <ConfirmSheet
        isOpen={isAsking}
        onClose={() => setIsAsking(false)}
        title={t('signOutTitle')}
        description={orders ? t('signOutWaiting', { count: orders }) : t('signOutHint')}
        confirmLabel={t('signOut')}
        isDanger={orders > 0}
        isPending={signOut.isPending}
        onConfirm={() => signOut.mutate()}
      />
    </>
  );
}
