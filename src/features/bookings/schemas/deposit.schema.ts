import { z } from 'zod';
import { parseRupees } from '@/lib/format/money-input';
import { rupeesField } from '@/lib/format/rupees-field';

/** The most the API takes as one deposit, in paisa. */
export const MAX_DEPOSIT = 100_000_000;

const paisa = (value: string) => parseRupees(value) ?? 0;

export const depositSchema = (max: number) =>
  z.object({
    amount: rupeesField(max).refine((value) => paisa(value) > 0, 'positive'),
    paymentMethodId: z.string().min(1, 'required'),
    reference: z.string().trim().max(80, 'tooLong'),
  });

export type DepositValues = z.input<ReturnType<typeof depositSchema>>;

/** One client id per dialog, so a double click moves the money once. */
export const toDepositInput = (values: DepositValues, clientId: string) => ({
  clientId,
  amount: paisa(values.amount),
  paymentMethodId: values.paymentMethodId,
  reference: values.reference.trim() || undefined,
});
