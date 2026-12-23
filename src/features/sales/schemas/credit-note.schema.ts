import { z } from 'zod';
import type { CreditNoteInput, SaleBill } from '../types';

const quantity = z.coerce.number<string>().int('number').min(0, 'notNegative');

export const creditNoteSchema = z
  .object({
    scope: z.enum(['whole', 'lines']),
    reason: z.string().trim().min(3, 'creditReason').max(300, 'tooLong'),
    lines: z.array(z.object({ billItemId: z.string(), max: z.number(), quantity })),
  })
  .superRefine((values, ctx) => {
    if (values.scope === 'whole') return;
    values.lines.forEach((line, index) => {
      if (line.quantity > line.max)
        ctx.addIssue({ code: 'custom', message: 'tooHigh', path: ['lines', index, 'quantity'] });
    });
    if (!values.lines.some((line) => line.quantity > 0))
      ctx.addIssue({ code: 'custom', message: 'atLeastOne', path: ['lines'] });
  });

export type CreditNoteValues = z.input<typeof creditNoteSchema>;
export type CreditNoteOutput = z.output<typeof creditNoteSchema>;

/** Lines that can be credited: those with an id, at most the quantity billed. */
export function toCreditNoteValues(bill: SaleBill): CreditNoteValues {
  return {
    scope: 'whole',
    reason: '',
    lines: bill.items
      .filter((item) => item.id)
      .map((item) => ({ billItemId: item.id ?? '', max: item.quantity, quantity: '0' })),
  };
}

export function toCreditNote(values: CreditNoteOutput, clientId: string): CreditNoteInput {
  if (values.scope === 'whole') return { clientId, reason: values.reason };
  return {
    clientId,
    reason: values.reason,
    items: values.lines
      .filter((line) => line.quantity > 0)
      .map((line) => ({ billItemId: line.billItemId, quantity: line.quantity })),
  };
}
