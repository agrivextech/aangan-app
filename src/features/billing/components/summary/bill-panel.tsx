import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { Panel } from '@/components/ui/panel';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import type { BillPreview } from '../../types';

export type BillSummary = Omit<BillPreview, 'invoiceType' | 'settlesOrder'>;

/** The bill as it will print: its lines, then the sum down to what the guest pays. */
export function BillPanel({ summary }: { summary: BillSummary }) {
  const colors = useColors();
  return (
    <Panel>
      <Stack gap={2.5} style={styles.part}>
        {summary.items.map((item) => (
          <BillLine key={item.orderItemId ?? item.name} item={item} />
        ))}
      </Stack>
      <Stack gap={2} style={[styles.part, styles.totals, { borderColor: colors.line }]}>
        <BillTotals summary={summary} />
      </Stack>
    </Panel>
  );
}

function BillLine({ item }: { item: BillSummary['items'][number] }) {
  const t = useTranslations('billing.summary');
  return (
    <Row gap={2} align="flex-start">
      <Txt tone="inkMuted" isNumeric style={styles.count}>
        {`${item.quantity}×`}
      </Txt>
      <Txt style={styles.name}>{item.name}</Txt>
      {item.isComplimentary ? (
        <Txt size="sm" tone="success">
          {t('complimentary')}
        </Txt>
      ) : (
        <Amount paisa={item.unitPrice * item.quantity} />
      )}
    </Row>
  );
}

/** Rows that are zero stay out. */
function BillTotals({ summary }: { summary: BillSummary }) {
  const t = useTranslations('billing.summary');
  const labelOf = ({ source, reason }: BillSummary['discounts'][number]) =>
    reason ? `${t(`source.${source}`)}, ${reason}` : t(`source.${source}`);
  return (
    <>
      <TotalRow label={t('subtotal')} paisa={summary.subtotal} />
      {summary.discounts.map((discount, index) => (
        <TotalRow
          key={`${discount.source}-${index}`}
          label={labelOf(discount)}
          paisa={-discount.amount}
        />
      ))}
      <TotalRow label={t('serviceCharge')} paisa={summary.serviceCharge} />
      <TotalRow label={t('vat', { rate: summary.vatRateBp / 100 })} paisa={summary.vatAmount} />
      <TotalRow label={t('delivery')} paisa={summary.deliveryCharge} />
      <TotalRow label={t('rounding')} paisa={summary.roundingAdjustment} />
      <Row justify="space-between">
        <Txt size="md" weight="semibold">
          {t('total')}
        </Txt>
        <Amount paisa={summary.total} size="xl" weight="semibold" />
      </Row>
    </>
  );
}

function TotalRow({ label, paisa }: { label: string; paisa: number }) {
  if (paisa === 0) return null;
  return (
    <Row gap={3} justify="space-between">
      <Txt tone="inkMuted" style={styles.name}>
        {label}
      </Txt>
      <Amount paisa={paisa} tone="ink" />
    </Row>
  );
}

const styles = StyleSheet.create({
  part: { padding: space(4) },
  totals: { borderTopWidth: 1 },
  count: { minWidth: 28 },
  name: { flex: 1 },
});
