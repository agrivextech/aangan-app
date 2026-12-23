import { Plus } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen, ScreenFooter } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { useCan } from '@/features/auth';
import { OnlinePauseButton } from '@/features/online-pause';
import { NEW_DELIVERY_PATH, type Order, OrderBoard } from '@/features/orders';
import { useDeliveryBoard } from '../api/use-delivery-data';
import { deliverySections } from '../lib/stages';
import { DeliveryCard } from './delivery-card';
import { FailSheet } from './fail-sheet';
import { SendOutSheet } from './send-out-sheet';

export function DeliveryScreen() {
  const t = useTranslations('delivery');
  const board = useDeliveryBoard();
  const [sending, setSending] = useState<Order | null>(null);
  const [failing, setFailing] = useState<Order | null>(null);
  return (
    <Screen
      title={t('title')}
      backTo="/more"
      actions={<OnlinePauseButton />}
      footer={<NewOrderFooter />}
    >
      <QueryView query={board}>
        {(orders) => (
          <OrderBoard
            sections={deliverySections(orders)}
            titleOf={(stage) => t(`stage.${stage}`)}
            renderCard={(order, stage) => (
              <DeliveryCard
                order={order}
                stage={stage}
                onSendOut={setSending}
                onFail={setFailing}
              />
            )}
            empty={<EmptyState title={t('emptyTitle')} description={t('emptyHint')} />}
            refetch={board.refetch}
          />
        )}
      </QueryView>
      {sending ? <SendOutSheet order={sending} onClose={() => setSending(null)} /> : null}
      {failing ? <FailSheet order={failing} onClose={() => setFailing(null)} /> : null}
    </Screen>
  );
}

function NewOrderFooter() {
  const t = useTranslations('delivery');
  const can = useCan();
  const router = useRouter();
  if (!can('order.take')) return null;
  return (
    <ScreenFooter>
      <Button
        size="lg"
        icon={Plus}
        label={t('newOrder')}
        onPress={() => router.push(NEW_DELIVERY_PATH)}
      />
    </ScreenFooter>
  );
}
