import { BellRing } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { EmptyState } from '@/components/ui/empty-state';
import { IconButton } from '@/components/ui/icon-button';
import { Sheet } from '@/components/ui/sheet';
import { Stack } from '@/components/ui/stack';
import { useGuestRequests } from '../api/use-guest-requests';
import { RequestRow } from './request-row';

/** Appears only while a guest is waiting for something. */
export function RequestsButton() {
  const t = useTranslations('guestRequests');
  const requests = useGuestRequests();
  const [isOpen, setIsOpen] = useState(false);
  const count = requests.length;
  if (count === 0 && !isOpen) return null;
  const close = () => setIsOpen(false);
  return (
    <>
      <IconButton
        icon={BellRing}
        label={t('open', { count })}
        tone="warning"
        count={count}
        onPress={() => setIsOpen(true)}
      />
      <Sheet isOpen={isOpen} onClose={close} title={t('title')} description={t('hint')}>
        {count === 0 ? <EmptyState title={t('emptyTitle')} /> : null}
        <Stack gap={3}>
          {requests.map((request) => (
            <RequestRow key={request.key} request={request} onOpenOrder={close} />
          ))}
        </Stack>
      </Sheet>
    </>
  );
}
