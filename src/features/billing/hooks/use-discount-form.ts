import { useState } from 'react';
import { parseRupees, toRupeesInput } from '@/lib/format/money-input';
import { BP, type Discount, discountAmount, discountCeiling } from '../lib/adjustments';
import type { DiscountType } from '../types';

const PERCENT_PATTERN = /^\d{1,3}(\.\d{1,2})?$/;

function parseValue(type: DiscountType, text: string): number | null {
  if (type === 'AMOUNT') return parseRupees(text);
  if (!PERCENT_PATTERN.test(text.trim())) return null;
  const bp = Math.round(Number(text) * 100);
  return bp > 0 && bp <= BP ? bp : null;
}

const toText = (discount?: Discount) =>
  !discount
    ? ''
    : discount.type === 'AMOUNT'
      ? toRupeesInput(discount.value)
      : String(discount.value / 100);

export type DiscountIssue = 'invalid' | 'overLimit' | 'overSubtotal' | null;

/** The discount being typed, checked against the bill and the person's own limit. */
export function useDiscountForm(current: Discount | undefined, subtotal: number, maxBp: number) {
  const [type, setType] = useState<DiscountType>(current?.type ?? 'PERCENT');
  const [text, setText] = useState(toText(current));
  const [reason, setReason] = useState(current?.reason ?? '');
  const value = parseValue(type, text);
  const discount = value ? { type, value, reason: reason.trim() } : null;
  const amount = discount ? discountAmount(discount, subtotal) : 0;
  const issue: DiscountIssue =
    text.trim() && !value
      ? 'invalid'
      : amount > subtotal
        ? 'overSubtotal'
        : amount > discountCeiling(subtotal, maxBp)
          ? 'overLimit'
          : null;
  return {
    type,
    setType: (next: DiscountType) => {
      setType(next);
      setText('');
    },
    text,
    setText,
    reason,
    setReason,
    amount,
    issue,
    discount: discount && !issue && discount.reason ? discount : null,
  };
}

export type DiscountForm = ReturnType<typeof useDiscountForm>;
