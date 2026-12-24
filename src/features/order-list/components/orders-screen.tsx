import { useState, type ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { QueryView } from '@/components/layout/query-view';
import { Screen } from '@/components/layout/screen';
import { ChipGroup } from '@/components/ui/chip-group';
import { Controls } from '@/components/ui/controls';
import { SearchBox } from '@/components/ui/search-box';
import { Segmented } from '@/components/ui/segmented';
import { Stack } from '@/components/ui/stack';
import { type Order, type OrderType, useOpenOrders } from '@/features/orders';
import { space } from '@/theme/tokens';
import { useDoneToday } from '../api/use-done-today';
import { countByType, type OrderFilters, type OrderView } from '../lib/filters';
import { OrderFeed } from './order-feed';

const TYPES: OrderType[] = ['DINE_IN', 'TAKEAWAY', 'DELIVERY'];

/** Every open order in the branch, and what was finished today. */
export function OrdersScreen({ actions }: { actions?: ReactNode }) {
  const t = useTranslations('orders');
  const [view, setView] = useState<OrderView>('open');
  const [filters, setFilters] = useState<OrderFilters>({ type: null, search: '' });
  const open = useOpenOrders();
  const done = useDoneToday(view === 'done');
  const query = view === 'open' ? open : done;
  return (
    <Screen title={t('title')} actions={actions}>
      <Stack gap={3} style={{ paddingVertical: space(3) }}>
        <Controls>
          <ViewSwitch value={view} openCount={open.data?.length} onChange={setView} />
          <SearchBox
            label={t('search')}
            placeholder={t('searchPlaceholder')}
            value={filters.search}
            onChange={(search) => setFilters({ ...filters, search })}
          />
        </Controls>
        <TypeChips
          orders={query.data ?? []}
          value={filters.type}
          onChange={(type) => setFilters({ ...filters, type })}
        />
      </Stack>
      <QueryView query={query}>
        {(orders) => (
          <OrderFeed orders={orders} filters={filters} view={view} refetch={query.refetch} />
        )}
      </QueryView>
    </Screen>
  );
}

interface ViewSwitchProps {
  value: OrderView;
  openCount: number | undefined;
  onChange: (view: OrderView) => void;
}

function ViewSwitch({ value, openCount, onChange }: ViewSwitchProps) {
  const t = useTranslations('orders');
  const openLabel =
    openCount === undefined ? t('view.open') : t('view.openCount', { count: openCount });
  return (
    <Segmented
      label={t('title')}
      value={value}
      options={[
        { value: 'open', label: openLabel },
        { value: 'done', label: t('view.done') },
      ]}
      onChange={onChange}
    />
  );
}

interface TypeChipsProps {
  orders: Order[];
  value: OrderType | null;
  onChange: (type: OrderType | null) => void;
}

function TypeChips({ orders, value, onChange }: TypeChipsProps) {
  const t = useTranslations('orders');
  const counts = countByType(orders);
  const chips = [
    { id: null, label: t('allTypes') },
    ...TYPES.map((type) => ({ id: type, label: t('typeCount', { type, count: counts[type] }) })),
  ];
  return <ChipGroup label={t('typeFilter')} chips={chips} value={value} onChange={onChange} />;
}
