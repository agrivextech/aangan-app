import { useTranslations } from 'use-intl';
import { CardList } from '@/components/ui/card-list';
import { EmptyState } from '@/components/ui/empty-state';
import type { Order } from '@/features/orders';
import { useOrderPlace } from '../api/use-order-place';
import { filterOrders, type OrderFilters, type OrderView } from '../lib/filters';
import { DoneOrderCard, OpenOrderCard } from './order-card';

export interface OrderFeedProps {
  orders: Order[];
  filters: OrderFilters;
  view: OrderView;
  refetch: () => Promise<unknown>;
}

/** Oldest open orders lead, because they have waited longest; finished ones are newest first. */
export function OrderFeed({ orders, filters, view, refetch }: OrderFeedProps) {
  const t = useTranslations('orders');
  const placeOf = useOrderPlace();
  const shown = filterOrders(orders, filters, placeOf);
  if (view === 'open') shown.sort((a, b) => a.openedAt.localeCompare(b.openedAt));
  const isFiltered = !!filters.type || !!filters.search.trim();
  const OrderCard = view === 'open' ? OpenOrderCard : DoneOrderCard;
  return (
    <CardList
      items={shown}
      renderCard={(item) => <OrderCard order={item} place={placeOf(item)} />}
      empty={<EmptyState title={isFiltered ? t('noMatch') : t(`empty.${view}`)} />}
      refetch={refetch}
    />
  );
}
