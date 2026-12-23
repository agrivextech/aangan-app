import { useTranslations } from 'use-intl';
import { Badge } from '@/components/ui/badge';
import { StatGrid, StatTile } from '@/components/ui/stat-tile';
import { useCan } from '@/features/auth';
import { needsAnswer, type Order, useOpenOrders, useOpenTime } from '@/features/orders';
import { ChangeBadge, useDayLabel, useSalesReport } from '@/features/reports';
import { useTableLabel } from '@/features/tables';
import { addDays, kathmanduToday } from '@/lib/format/kathmandu-time';
import { formatMoney } from '@/lib/format/money';

const WEEK = 7;

/** Today's takings beside the same day last week, and the floor right now. */
export function TodayStats() {
  const can = useCan();
  return (
    <StatGrid>
      <SalesTiles />
      {can('order.take') ? <FloorTiles /> : null}
    </StatGrid>
  );
}

function SalesTiles() {
  const t = useTranslations('today.today');
  const dayLabel = useDayLabel();
  const today = kathmanduToday();
  const lastWeek = addDays(today, -WEEK);
  const { data } = useSalesReport({ from: today, to: today });
  const { data: before } = useSalesReport({ from: lastWeek, to: lastWeek });
  return (
    <>
      <StatTile
        label={t('sales')}
        value={data && formatMoney(data.net)}
        badge={data ? <ChangeBadge now={data.net} before={before?.net} /> : null}
        detail={
          before &&
          t('lastWeek', { amount: formatMoney(before.net), day: dayLabel(lastWeek, 'weekday') })
        }
      />
      <StatTile
        label={t('bills')}
        value={data?.bills}
        detail={data && t('average', { amount: formatMoney(data.averageBill) })}
      />
    </>
  );
}

const valueOf = (orders: Order[]) => orders.reduce((sum, order) => sum + order.subtotal, 0);

function FloorTiles() {
  const t = useTranslations('today.today');
  const { data } = useOpenOrders();
  const waiting = data?.filter(needsAnswer).length ?? 0;
  const running = data
    ?.filter((order) => !needsAnswer(order))
    .sort((a, b) => a.openedAt.localeCompare(b.openedAt));
  const oldest = running?.[0];
  return (
    <>
      <StatTile
        label={t('open')}
        value={running?.length}
        badge={waiting ? <Badge tone="brand" label={t('toApprove', { count: waiting })} /> : null}
        detail={running && t('onFloor', { amount: formatMoney(valueOf(running)) })}
      />
      {oldest ? (
        <OldestTile order={oldest} />
      ) : (
        <StatTile label={t('oldest')} value={running && t('none')} detail={t('noneAbout')} />
      )}
    </>
  );
}

function OldestTile({ order }: { order: Order }) {
  const t = useTranslations('today.today');
  const { label } = useOpenTime(order.openedAt);
  const table = useTableLabel(order.tableIds);
  return (
    <StatTile
      label={t('oldest')}
      value={label}
      detail={table || t('order', { number: order.number })}
    />
  );
}
