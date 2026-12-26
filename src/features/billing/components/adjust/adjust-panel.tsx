import {
  BadgePercent,
  FileText,
  Gift,
  Split,
  Ticket,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Row } from '@/components/ui/stack';
import { useCan, useHasPart } from '@/features/auth';
import { formatMoney } from '@/lib/format/money';
import type { Checkout } from '../../hooks/use-checkout';
import { countLeft } from '../../lib/split';
import { AdjustButton } from './adjust-button';
import { AdjustSheets, type Editing } from './adjust-sheets';

const ICONS: Record<Editing, LucideIcon> = {
  split: Split,
  discount: BadgePercent,
  customer: UserRound,
  coupon: Ticket,
  points: Gift,
  buyer: FileText,
};

/** Everything that can change the bill. Each button says what is set now. */
export function AdjustPanel({ checkout }: { checkout: Checkout }) {
  const t = useTranslations('billing.adjust');
  const [editing, setEditing] = useState<Editing | null>(null);
  const values = useAdjustValues(checkout);
  const offered = useOffered(checkout);
  return (
    <>
      <Row gap={2} isWrapped>
        {offered.map((key) => (
          <AdjustButton
            key={key}
            icon={ICONS[key]}
            label={t(key)}
            value={values[key]}
            onPress={() => setEditing(key)}
          />
        ))}
      </Row>
      {editing ? (
        <AdjustSheets editing={editing} checkout={checkout} onDone={() => setEditing(null)} />
      ) : null}
    </>
  );
}

function useOffered({ adjustments, billable }: Checkout): Editing[] {
  const can = useCan();
  const hasPart = useHasPart();
  const offers: [Editing, boolean][] = [
    ['customer', hasPart('CUSTOMERS')],
    ['discount', can('bill.discount')],
    ['split', countLeft(billable) > 1],
    ['coupon', hasPart('COUPONS')],
    ['points', hasPart('LOYALTY') && (adjustments.customer?.loyaltyPoints ?? 0) > 0],
    ['buyer', true],
  ];
  return offers.filter(([, isOffered]) => isOffered).map(([key]) => key);
}

function useAdjustValues(checkout: Checkout): Record<Editing, string | undefined> {
  const t = useTranslations('billing.adjust');
  const { adjustments, buyer, billable } = checkout;
  const { discount, customer, couponCode, redeemPoints, split } = adjustments;
  const splitCount = split?.reduce((sum, line) => sum + line.quantity, 0) ?? 0;
  const size =
    discount?.type === 'PERCENT' ? `${discount.value / 100}%` : formatMoney(discount?.value ?? 0);
  return {
    split: split && t('splitValue', { count: splitCount, total: countLeft(billable) }),
    discount: discount && `${size}, ${discount.reason}`,
    customer:
      customer && t('customerValue', { name: customer.name, points: customer.loyaltyPoints }),
    coupon: couponCode,
    points: redeemPoints ? t('pointsValue', { points: redeemPoints }) : undefined,
    buyer: buyer?.pan ? t('buyerPan', { pan: buyer.pan }) : buyer?.name,
  };
}
