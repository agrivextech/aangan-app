import { Plus } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen, ScreenFooter } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { useCan } from '@/features/auth';
import { OnlinePauseButton } from '@/features/online-pause';
import {
  mergeOrders,
  NEW_TAKEAWAY_PATH,
  OrderBoard,
  useOpenOrders,
  usePickupOrders,
} from '@/features/orders';
import { boardSections } from '../lib/board';
import { PickupCard } from './pickup-card';

/** Open counter orders and today's paid ones still waiting at the pass, in one board. */
function useTakeawayBoard() {
  const open = useOpenOrders();
  const pickup = usePickupOrders('TAKEAWAY');
  const counter = open.data?.filter((order) => order.type === 'TAKEAWAY');
  return {
    data: counter && pickup.data ? boardSections(mergeOrders(counter, pickup.data)) : undefined,
    error: open.error ?? pickup.error,
    refetch: () => Promise.all([open.refetch(), pickup.refetch()]),
  };
}

export function TakeawayScreen() {
  const t = useTranslations('takeaway');
  const board = useTakeawayBoard();
  return (
    <Screen
      title={t('title')}
      backTo="/more"
      actions={<OnlinePauseButton />}
      footer={<NewOrderFooter />}
    >
      <QueryView query={board}>
        {(sections) => (
          <OrderBoard
            sections={sections}
            titleOf={(key) => t(`section.${key}`)}
            renderCard={(order, key) => <PickupCard order={order} isReady={key === 'ready'} />}
            empty={<EmptyState title={t('emptyTitle')} description={t('emptyHint')} />}
            refetch={board.refetch}
          />
        )}
      </QueryView>
    </Screen>
  );
}

function NewOrderFooter() {
  const t = useTranslations('takeaway');
  const can = useCan();
  const router = useRouter();
  if (!can('order.take')) return null;
  return (
    <ScreenFooter>
      <Button
        size="lg"
        icon={Plus}
        label={t('newOrder')}
        onPress={() => router.push(NEW_TAKEAWAY_PATH)}
      />
    </ScreenFooter>
  );
}
