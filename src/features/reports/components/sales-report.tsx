import { useTranslations } from 'use-intl';
import { ShareRows } from '@/components/charts/share-rows';
import { Panel, PanelHeader } from '@/components/ui/panel';
import { Stack } from '@/components/ui/stack';
import { PanelColumns } from '@/components/ui/panel-columns';
import { StatGrid, StatTile } from '@/components/ui/stat-tile';
import { formatMoney } from '@/lib/format/money';
import { useCategoriesReport, useSalesReport } from '../api/use-sales-reports';
import { previousRange, type ReportRange } from '../lib/range';
import { ChangeBadge } from './change-badge';
import { ReportPanel } from './report-panel';
import { DailySalesChart, HourlySalesChart } from './sales-charts';

export function SalesReport({ range }: { range: ReportRange }) {
  const t = useTranslations('reports.sales.categories');
  const { data } = useCategoriesReport(range);
  return (
    <>
      <SalesStats range={range} />
      <PanelColumns>
        <SalesTrend range={range} />
        <ReportPanel title={t('title')} about={t('about')} rows={data}>
          {(rows) => (
            <ShareRows
              rows={rows.map(({ category, amount, quantity }) => ({
                key: category,
                name: category,
                amount,
                detail: `${t('sold')} ${quantity}`,
              }))}
            />
          )}
        </ReportPanel>
      </PanelColumns>
    </>
  );
}

function SalesStats({ range }: { range: ReportRange }) {
  const t = useTranslations('reports.sales.stats');
  const { data } = useSalesReport(range);
  const { data: before } = useSalesReport(previousRange(range));
  return (
    <StatGrid>
      <StatTile
        label={t('net')}
        value={data && formatMoney(data.net)}
        badge={data ? <ChangeBadge now={data.net} before={before?.net} /> : null}
        detail={before && t('before', { amount: formatMoney(before.net) })}
      />
      <StatTile
        label={t('bills')}
        value={data?.bills}
        badge={data ? <ChangeBadge now={data.bills} before={before?.bills} /> : null}
        detail={data && t('average', { amount: formatMoney(data.averageBill) })}
      />
      <StatTile
        label={t('discounts')}
        value={data && formatMoney(data.discount)}
        detail={
          data && t('returns', { count: data.returnCount, amount: formatMoney(data.returns) })
        }
      />
      <StatTile
        label={t('vat')}
        value={data && formatMoney(data.vat)}
        detail={data && t('service', { amount: formatMoney(data.serviceCharge) })}
      />
    </StatGrid>
  );
}

/** Sales by hour for a single day, by day for anything longer. */
function SalesTrend({ range }: { range: ReportRange }) {
  const t = useTranslations('reports.sales.trend');
  const isOneDay = range.from === range.to;
  return (
    <Panel>
      <PanelHeader
        title={t(isOneDay ? 'byHour' : 'byDay')}
        description={t(isOneDay ? 'byHourAbout' : 'byDayAbout')}
      />
      <Stack pad={4}>
        {isOneDay ? <HourlySalesChart range={range} /> : <DailySalesChart range={range} />}
      </Stack>
    </Panel>
  );
}
