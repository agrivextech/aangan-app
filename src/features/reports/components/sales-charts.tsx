import { useTranslations } from 'use-intl';
import { ColumnChart, type ColumnPoint } from '@/components/charts/column-chart';
import { Skeleton } from '@/components/ui/skeleton';
import { formatMoney } from '@/lib/format/money';
import { useHourlyReport, useSalesReport } from '../api/use-sales-reports';
import { useDayLabel } from '../hooks/use-day-label';
import type { ReportRange } from '../lib/range';
import { dailyTrend, hourlyTrend, type TrendPoint } from '../lib/trend';

/** Up to a week, each day is labelled with its month too. */
const SHORT_RANGE_DAYS = 7;
const CHART_HEIGHT = 210;

function useDetail() {
  const t = useTranslations('reports.sales.trend');
  return (point: TrendPoint) => t('detail', { amount: formatMoney(point.net), count: point.bills });
}

export function DailySalesChart({ range }: { range: ReportRange }) {
  const t = useTranslations('reports.sales.trend');
  const { data } = useSalesReport(range);
  const dayLabel = useDayLabel();
  const detail = useDetail();
  if (!data) return <Skeleton height={CHART_HEIGHT} />;
  const trend = dailyTrend(range, data.days);
  const axis = trend.length > SHORT_RANGE_DAYS ? 'axis' : 'short';
  const points: ColumnPoint[] = trend.map((point) => ({
    key: point.key,
    label: dayLabel(point.key, axis),
    value: point.net,
    title: dayLabel(point.key, 'long'),
    detail: detail(point),
  }));
  return <ColumnChart label={t('byDay')} points={points} empty={t('noSales')} />;
}

export function HourlySalesChart({ range }: { range: ReportRange }) {
  const t = useTranslations('reports.sales.trend');
  const { data } = useHourlyReport(range);
  const detail = useDetail();
  if (!data) return <Skeleton height={CHART_HEIGHT} />;
  const points: ColumnPoint[] = hourlyTrend(data).map((point) => ({
    key: point.key,
    label: point.key,
    value: point.net,
    title: t('hour', { hour: point.key.padStart(2, '0') }),
    detail: detail(point),
  }));
  return <ColumnChart label={t('byHour')} points={points} empty={t('noSales')} />;
}
