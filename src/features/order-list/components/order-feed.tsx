import { FlatList, RefreshControl } from 'react-native';
import { useTranslations } from 'use-intl';
import { EmptyState } from '@/components/ui/empty-state';
import type { Order } from '@/features/orders';
import { usePullRefresh } from '@/hooks/use-pull-refresh';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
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
  const colors = useColors();
  const placeOf = useOrderPlace();
  const pull = usePullRefresh(refetch);
  const shown = filterOrders(orders, filters, placeOf);
  if (view === 'open') shown.sort((a, b) => a.openedAt.localeCompare(b.openedAt));
  const isFiltered = !!filters.type || !!filters.search.trim();
  const OrderCard = view === 'open' ? OpenOrderCard : DoneOrderCard;
  return (
    <FlatList
      data={shown}
      keyExtractor={(order) => order.id}
      renderItem={({ item }) => <OrderCard order={item} place={placeOf(item)} />}
      ListEmptyComponent={<EmptyState title={isFiltered ? t('noMatch') : t(`empty.${view}`)} />}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ gap: space(2.5), paddingHorizontal: space(4), paddingBottom: 16 }}
      refreshControl={
        <RefreshControl
          refreshing={pull.isRefreshing}
          onRefresh={pull.onRefresh}
          colors={[colors.brand]}
        />
      }
    />
  );
}
