import type { ReactNode } from 'react';
import { useMe } from '@/features/auth';
import type { Checkout } from '../../hooks/use-checkout';
import type { Adjustments } from '../../lib/adjustments';
import type { Buyer, Customer } from '../../types';
import { BuyerSheet } from './buyer-sheet';
import { CouponSheet } from './coupon-sheet';
import { CustomerSheet } from './customer-sheet';
import { DiscountSheet } from './discount-sheet';
import { PointsSheet } from './points-sheet';
import { SplitSheet } from './split-sheet';

export type Editing = 'split' | 'discount' | 'customer' | 'coupon' | 'points' | 'buyer';

interface EditorProps {
  checkout: Checkout;
  onDone: () => void;
  set: (patch: Partial<Adjustments>) => void;
}

/** The open sheet; each change closes it. */
export function AdjustSheets(props: Omit<EditorProps, 'set'> & { editing: Editing }) {
  const { editing, checkout, onDone } = props;
  const Editor = EDITORS[editing];
  const set = (patch: Partial<Adjustments>) => {
    checkout.setAdjustments({ ...checkout.adjustments, ...patch });
    onDone();
  };
  return <Editor checkout={checkout} onDone={onDone} set={set} />;
}

function SplitEditor({ checkout, onDone, set }: EditorProps) {
  return (
    <SplitSheet
      billable={checkout.billable}
      current={checkout.adjustments.split}
      onClose={onDone}
      onChange={(split) => set({ split })}
    />
  );
}

function DiscountEditor({ checkout, onDone, set }: EditorProps) {
  const { data: me } = useMe();
  return (
    <DiscountSheet
      current={checkout.adjustments.discount}
      subtotal={checkout.summary?.subtotal ?? 0}
      maxDiscountBp={me?.maxDiscountBp ?? 0}
      onClose={onDone}
      onChange={(discount) => set({ discount })}
    />
  );
}

/** A different guest brings their own points, so the last one's are dropped. */
function CustomerEditor({ checkout, onDone, set }: EditorProps) {
  return (
    <CustomerSheet
      current={checkout.adjustments.customer}
      onClose={onDone}
      onChange={(customer) => set({ customer, redeemPoints: undefined })}
    />
  );
}

function CouponEditor({ checkout, onDone, set }: EditorProps) {
  return (
    <CouponSheet
      current={checkout.adjustments.couponCode}
      onClose={onDone}
      onChange={(couponCode) => set({ couponCode })}
    />
  );
}

function PointsEditor({ checkout, onDone, set }: EditorProps) {
  const { customer, redeemPoints } = checkout.adjustments;
  return (
    <PointsSheet
      available={customer?.loyaltyPoints ?? 0}
      current={redeemPoints}
      onClose={onDone}
      onChange={(points) => set({ redeemPoints: points })}
    />
  );
}

const buyerFrom = (customer?: Customer): Buyer | undefined =>
  customer && {
    name: customer.name,
    pan: customer.panNumber ?? undefined,
    phone: customer.phone ?? undefined,
  };

function BuyerEditor({ checkout, onDone }: EditorProps) {
  return (
    <BuyerSheet
      current={checkout.buyer}
      suggested={buyerFrom(checkout.adjustments.customer)}
      onClose={onDone}
      onChange={(buyer) => {
        checkout.setBuyer(buyer);
        onDone();
      }}
    />
  );
}

const EDITORS: Record<Editing, (props: EditorProps) => ReactNode> = {
  split: SplitEditor,
  discount: DiscountEditor,
  customer: CustomerEditor,
  coupon: CouponEditor,
  points: PointsEditor,
  buyer: BuyerEditor,
};
