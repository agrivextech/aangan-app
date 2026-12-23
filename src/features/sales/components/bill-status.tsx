import { useTranslations } from 'use-intl';
import { Badge } from '@/components/ui/badge';
import type { SaleBill } from '../types';

const PAYMENT_TONES = { PAID: 'success', PARTIAL: 'warning', UNPAID: 'danger' } as const;

/** Cancelled wins; otherwise how much of the bill has been paid. */
export function BillStatus({ bill }: { bill: SaleBill }) {
  const t = useTranslations('sales.status');
  if (bill.status === 'CANCELLED') return <Badge label={t('cancelled')} />;
  return <Badge tone={PAYMENT_TONES[bill.paymentStatus]} label={t(bill.paymentStatus)} />;
}
