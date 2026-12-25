import { PanelColumns } from '@/components/ui/panel-columns';
import { useTranslations } from 'use-intl';
import { ShareRows } from '@/components/charts/share-rows';
import { formatMoney } from '@/lib/format/money';
import { useDiscountsReport, usePaymentsReport } from '../api/use-sales-reports';
import type { ReportRange } from '../lib/range';
import { ReportPanel } from './report-panel';

/** How guests paid, and what was let go. */
export function MoneyReport({ range }: { range: ReportRange }) {
  return (
    <PanelColumns>
      <PaymentRows range={range} />
      <DiscountRows range={range} />
    </PanelColumns>
  );
}

function PaymentRows({ range }: { range: ReportRange }) {
  const t = useTranslations('reports.sales.payments');
  const { data } = usePaymentsReport(range);
  return (
    <ReportPanel title={t('title')} about={t('about')} rows={data}>
      {(rows) => (
        <ShareRows
          rows={rows.map(({ paymentMethodId, name, net, count, tips, refunds }) => ({
            key: paymentMethodId,
            name,
            amount: net,
            detail: [
              t('times', { count }),
              tips ? `${t('tips')} ${formatMoney(tips)}` : null,
              refunds ? `${t('refunds')} ${formatMoney(refunds)}` : null,
            ]
              .filter(Boolean)
              .join(', '),
          }))}
        />
      )}
    </ReportPanel>
  );
}

const SOURCES = ['MANUAL', 'PROMOTION', 'COUPON', 'LOYALTY', 'MEMBERSHIP'] as const;

function DiscountRows({ range }: { range: ReportRange }) {
  const t = useTranslations('reports.sales.discounts');
  const { data } = useDiscountsReport(range);
  const sourceOf = (source: string) => {
    const known = SOURCES.find((candidate) => candidate === source);
    return known ? t(`source.${known}`) : source;
  };
  return (
    <ReportPanel title={t('title')} about={t('about')} rows={data}>
      {(rows) => (
        <ShareRows
          rows={rows.map(({ source, reason, givenBy, amount, count }) => ({
            key: `${source} ${reason} ${givenBy}`,
            name: reason || t('noReason'),
            amount,
            detail: [sourceOf(source), givenBy, `${t('count')} ${count}`]
              .filter(Boolean)
              .join(', '),
          }))}
        />
      )}
    </ReportPanel>
  );
}
