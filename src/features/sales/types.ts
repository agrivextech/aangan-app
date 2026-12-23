import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type SaleBill = Schemas['BillDto'];
export type CreditNote = Schemas['CreditNoteDto'];
export type CreditNoteInput = Schemas['CreditNoteInputDto'];
export type BillPayment = Schemas['PaymentDto'];
export type RefundInput = Schemas['RefundDto'];
export type PaymentStatus = SaleBill['paymentStatus'];

export interface BillQuery {
  from: string;
  to: string;
  search?: string;
  paymentStatus?: PaymentStatus;
}
