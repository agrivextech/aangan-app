import { z } from 'zod';
import { optionalText, orUndefined } from '@/lib/form/fields';
import { parseRupees } from '@/lib/format/money-input';
import { rupeesField } from '@/lib/format/rupees-field';
import type { RefundInput } from '../types';

const MAX_PAISA = 1_000_000_000;

/** Money back on a credit note: more than zero, never above what is left to refund. */
export const refundSchema = (refundablePaisa: number) =>
  z
    .object({
      amount: rupeesField(MAX_PAISA)
        .refine((value) => (parseRupees(value) ?? 0) > 0, 'positive')
        .refine((value) => (parseRupees(value) ?? 0) <= refundablePaisa, 'moreThanRefundable'),
      paymentMethodId: z.string().min(1, 'required'),
      needsCode: z.boolean(),
      reference: optionalText(80),
    })
    .refine((values) => !values.needsCode || values.reference.trim().length > 0, {
      message: 'voucherCode',
      path: ['reference'],
    });

export type RefundValues = z.input<ReturnType<typeof refundSchema>>;

export function toRefund(values: RefundValues, clientId: string): RefundInput {
  return {
    clientId,
    paymentMethodId: values.paymentMethodId,
    amount: parseRupees(values.amount) ?? 0,
    reference: orUndefined(values.reference.trim()),
  };
}
