import { useTranslations } from 'use-intl';
import { CheckRow } from '@/components/ui/check-row';
import { Skeleton } from '@/components/ui/skeleton';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { itemCount, useOpenOrders, type Order } from '@/features/orders';
import { useTableLabel } from '@/features/tables';

export interface OrderPickerProps {
  /** The order being changed; it is left out of the list. */
  orderId: string;
  value: string | null;
  onChange: (orderId: string) => void;
}

/** Other open orders in the branch. */
export function OrderPicker({ orderId, value, onChange }: OrderPickerProps) {
  const t = useTranslations('order.actions');
  const open = useOpenOrders();
  if (!open.data) return <Skeleton height={120} />;
  const others = open.data.filter((order) => order.id !== orderId && order.status === 'OPEN');
  if (!others.length) return <Txt tone="inkMuted">{t('noOtherOrders')}</Txt>;
  return (
    <Stack gap={2} accessibilityRole="radiogroup" accessibilityLabel={t('pickOrder')}>
      {others.map((order) => (
        <OrderOption
          key={order.id}
          order={order}
          isPicked={value === order.id}
          onPick={() => onChange(order.id)}
        />
      ))}
    </Stack>
  );
}

interface OrderOptionProps {
  order: Order;
  isPicked: boolean;
  onPick: () => void;
}

function OrderOption({ order, isPicked, onPick }: OrderOptionProps) {
  const t = useTranslations('order');
  const tables = useTableLabel(order.tableIds);
  return (
    <CheckRow
      isRadio
      label={order.type === 'DINE_IN' && tables ? tables : t(`bar.kind.${order.type}`)}
      detail={t('actions.orderSummary', { number: order.number, count: itemCount(order) })}
      isChecked={isPicked}
      onChange={onPick}
    />
  );
}
