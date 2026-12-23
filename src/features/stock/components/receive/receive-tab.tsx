import { useState } from 'react';
import { useFormatter, useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ScrollBody } from '@/components/ui/scroll-body';
import { Txt } from '@/components/ui/txt';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { useExpectedOrders } from '../../api/use-orders';
import type { PurchaseOrder, Shelf } from '../../types';
import { ReceiveForm } from './receive-form';

/** Goods at the back door, checked in against the order they were bought on. */
export function ReceiveTab({ shelf }: { shelf: Shelf }) {
  const orders = useExpectedOrders();
  const [openId, setOpenId] = useState<string | null>(null);
  const open = orders.data?.find((order) => order.id === openId);
  if (open)
    return <ReceiveForm order={open} stores={shelf.stores} onClose={() => setOpenId(null)} />;
  return (
    <QueryView query={orders}>
      {(rows) => <OrderList orders={rows} refetch={orders.refetch} onOpen={setOpenId} />}
    </QueryView>
  );
}

interface OrderListProps {
  orders: PurchaseOrder[];
  refetch: () => Promise<unknown>;
  onOpen: (id: string) => void;
}

function OrderList({ orders, refetch, onOpen }: OrderListProps) {
  const t = useTranslations('stock.receive');
  const pull = usePullRefresh(refetch);
  return (
    <ScrollBody gap={2.5} {...pull}>
      {orders.length ? (
        <Txt tone="inkMuted">{t('about')}</Txt>
      ) : (
        <EmptyState title={t('emptyTitle')} description={t('emptyHint')} />
      )}
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} onOpen={() => onOpen(order.id)} />
      ))}
    </ScrollBody>
  );
}

function OrderCard({ order, onOpen }: { order: PurchaseOrder; onOpen: () => void }) {
  const t = useTranslations('stock.receive');
  const format = useFormatter();
  const day =
    order.expectedOn && format.dateTime(new Date(order.expectedOn), { dateStyle: 'medium' });
  return (
    <Card label={order.supplier} onPress={onOpen}>
      <Txt size="md" weight="semibold">
        {order.supplier}
      </Txt>
      <Txt numberOfLines={2}>{order.lines.map((line) => line.name).join(', ')}</Txt>
      <Txt size="sm" tone="inkMuted">
        {day ? t('orderOn', { number: order.number, day }) : order.number}
      </Txt>
    </Card>
  );
}
