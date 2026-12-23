import type { components } from '@/lib/api/schema';
import type { Customer, DiscountType } from '../types';
import type { SplitLine } from './split';

export interface Discount {
  type: DiscountType;
  /** Basis points for a percent, paisa for an amount, as the API takes it. */
  value: number;
  reason: string;
}

/** What the cashier has changed on the bill before issuing it. */
export interface Adjustments {
  discount?: Discount;
  customer?: Customer;
  couponCode?: string;
  redeemPoints?: number;
  /** Bill only these items; left out, the bill takes everything still unbilled. */
  split?: SplitLine[];
}

type PreviewBody = components['schemas']['BillPreviewDto'];

export const BP = 10_000;

export function previewBody({
  discount,
  customer,
  couponCode,
  redeemPoints,
  split,
}: Adjustments): PreviewBody {
  return {
    items: split,
    discount,
    couponCode,
    customerId: customer?.id,
    // Points belong to a customer; without one there is nothing to redeem.
    redeemPoints: customer ? redeemPoints : undefined,
  };
}

/** The most a person may knock off this subtotal, in paisa. */
export const discountCeiling = (subtotal: number, maxDiscountBp: number) =>
  Math.floor((subtotal * maxDiscountBp) / BP);

export function discountAmount(discount: Discount, subtotal: number): number {
  return discount.type === 'AMOUNT' ? discount.value : Math.round((subtotal * discount.value) / BP);
}
