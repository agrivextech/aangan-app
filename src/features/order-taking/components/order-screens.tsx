import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen } from '@/components/layout/screen';
import { SkeletonList } from '@/components/ui/skeleton';
import { orderPath, useOpenOrders, useOrder } from '@/features/orders';
import { OrderWorkspace } from './order-workspace';

export function OrderScreen({ orderId }: { orderId: string }) {
  const t = useTranslations('order');
  const order = useOrder(orderId);
  if (order.data) return <OrderWorkspace target={{ orderId }} order={order.data} />;
  return (
    <Screen title={t('title')} backTo="/">
      <QueryView query={order}>{() => null}</QueryView>
    </Screen>
  );
}

/**
 * Before the first send there is no order, only picks for the table. If someone else has
 * opened one on this table meanwhile, go to it instead of starting a second.
 */
export function NewTableOrderScreen({ tableId }: { tableId: string }) {
  const t = useTranslations('order');
  const router = useRouter();
  const { data: orders } = useOpenOrders();
  const running = orders?.find((order) => order.tableIds.includes(tableId));
  useEffect(() => {
    if (running) router.replace(orderPath(running.id));
  }, [running, router]);
  if (orders && !running) return <OrderWorkspace target={{ tableId }} />;
  return (
    <Screen title={t('title')} backTo="/tables">
      <SkeletonList />
    </Screen>
  );
}

export function NewTakeawayScreen() {
  return <OrderWorkspace target={{ type: 'TAKEAWAY' }} />;
}
