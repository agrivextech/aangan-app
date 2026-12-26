import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { FactRow } from '@/components/ui/fact-row';
import { Panel, PanelHeader } from '@/components/ui/panel';
import { Stack } from '@/components/ui/stack';
import { formatMoney } from '@/lib/format/money';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import type { SaleBill } from '../types';
import { BillStatus } from './bill-status';

type Line = SaleBill['items'][number];

/** What was sold on the bill, then the sums the way the printed bill shows them. */
export function BillLines({ bill }: { bill: SaleBill }) {
  const t = useTranslations('sales.bill');
  const colors = useColors();
  const detailsOf = (line: Line) => [
    `${line.quantity} × ${formatMoney(line.unitPrice)}`,
    line.discount ? `${t('discount')} ${formatMoney(line.discount)}` : null,
    line.isComplimentary ? t('complimentary') : null,
    line.taxClass === 'EXEMPT' ? t('exempt') : null,
  ];
  return (
    <Panel>
      <PanelHeader title={t('linesTitle')} action={<BillStatus bill={bill} />} />
      <Stack gap={3} pad={4}>
        {bill.items.map((line) => (
          <FactRow key={line.id ?? line.name} label={line.name} details={detailsOf(line)} isStrong>
            <Amount paisa={line.amount} />
          </FactRow>
        ))}
      </Stack>
      <Stack gap={2} pad={4} style={[styles.totals, { borderColor: colors.line }]}>
        <BillTotals bill={bill} />
      </Stack>
    </Panel>
  );
}

function BillTotals({ bill }: { bill: SaleBill }) {
  const t = useTranslations('sales.bill.totals');
  const rows = [
    ['subtotal', bill.subtotal],
    ['discountTotal', -bill.discountTotal],
    ['serviceCharge', bill.serviceCharge],
    ['taxableAmount', bill.taxableAmount],
    ['exemptAmount', bill.exemptAmount],
    ['vatAmount', bill.vatAmount],
    ['deliveryCharge', bill.deliveryCharge],
    ['roundingAdjustment', bill.roundingAdjustment],
  ] as const;
  return (
    <>
      {rows
        .filter(([key, paisa]) => paisa !== 0 || key === 'vatAmount')
        .map(([key, paisa]) => (
          <FactRow key={key} label={t(key, { rate: bill.vatRateBp / 100 })}>
            <Amount paisa={paisa} tone="ink" />
          </FactRow>
        ))}
      <FactRow label={t('total')} isStrong>
        <Amount paisa={bill.total} size="lg" weight="semibold" />
      </FactRow>
    </>
  );
}

const styles = StyleSheet.create({
  totals: { borderTopWidth: 1, marginTop: -space(1) },
});
