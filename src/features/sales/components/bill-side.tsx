import { useTranslations } from 'use-intl';
import { Amount } from '@/components/ui/amount';
import { FactRow } from '@/components/ui/fact-row';
import { Panel, PanelHeader } from '@/components/ui/panel';
import { Skeleton } from '@/components/ui/skeleton';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useCan } from '@/features/auth';
import { formatMoney } from '@/lib/format/money';
import { useBillPayments } from '../api/use-sales-bills';
import { useStamp } from '../hooks/use-stamp';
import type { SaleBill } from '../types';

/** Who the bill was made out to; walk-in bills carry no name. */
export function BuyerPanel({ bill }: { bill: SaleBill }) {
  const t = useTranslations('sales.buyer');
  const facts = [
    ['name', bill.buyerName ?? t('walkIn')],
    ['pan', bill.buyerPan],
    ['phone', bill.buyerPhone],
    ['address', bill.buyerAddress],
  ] as const;
  return (
    <Panel>
      <PanelHeader title={t('title')} />
      <Stack gap={2} pad={4}>
        {facts.map(([key, value]) =>
          value ? (
            <FactRow key={key} label={t(key)}>
              {value}
            </FactRow>
          ) : null,
        )}
      </Stack>
    </Panel>
  );
}

/** Money taken against the bill, one line per tender; needs the right to take payments. */
export function PaymentsPanel({ bill }: { bill: SaleBill }) {
  const t = useTranslations('sales');
  const can = useCan();
  const stamp = useStamp();
  const { data } = useBillPayments(bill.id, can('payment.take'));
  if (!can('payment.take')) return null;
  const paid = { paid: formatMoney(bill.paidAmount), total: formatMoney(bill.total) };
  return (
    <Panel>
      <PanelHeader title={t('payments.title')} description={t('payments.paid', paid)} />
      <Stack gap={3} pad={4}>
        {data ? null : <Skeleton height={44} />}
        {data?.length === 0 ? <Txt tone="inkMuted">{t('payments.none')}</Txt> : null}
        {data?.map((payment) => (
          <FactRow
            key={payment.id}
            label={t(`methods.${payment.methodType}`)}
            details={[stamp(payment.receivedAt), payment.reference]}
          >
            <Amount paisa={payment.amount} />
          </FactRow>
        ))}
      </Stack>
    </Panel>
  );
}
