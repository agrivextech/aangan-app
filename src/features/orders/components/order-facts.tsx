import { useTranslations } from 'use-intl';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { Txt } from '@/components/ui/txt';
import { useOpenTime } from '../hooks/use-open-time';
import { paymentProgress, type PaymentProgress } from '../lib/order-progress';
import type { Order } from '../types';

const PAYMENT_TONES: Record<PaymentProgress, BadgeTone> = {
  unpaid: 'warning',
  billed: 'warning',
  paid: 'success',
};

export function PaymentBadge({ order }: { order: Order }) {
  const t = useTranslations('takeaway.payment');
  const payment = paymentProgress(order);
  return <Badge tone={PAYMENT_TONES[payment]} label={t(payment)} />;
}

export function OpenTime({ openedAt }: { openedAt: string }) {
  return (
    <Txt size="sm" tone="inkMuted" isNumeric>
      {useOpenTime(openedAt).label}
    </Txt>
  );
}
