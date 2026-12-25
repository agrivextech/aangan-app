import type { components } from '@/lib/api/schema';
import type { TenderDraft } from './lib/tenders';

type Schemas = components['schemas'];

export type Bill = Schemas['BillDto'];
export type BillPreview = Schemas['BillPreviewResultDto'];
export type PaymentMethod = Schemas['PaymentMethodDto'];
export type HeldDeposit = Schemas['HeldDepositDto'];
export type MethodType = PaymentMethod['type'];
export type Buyer = Schemas['BuyerDto'];
export type { Customer } from '@/features/customers';
export type DiscountType = Schemas['DiscountInputDto']['type'];
export type Payment = Schemas['PaymentDto'];

/** What the till shows once a bill is settled. */
export interface PaymentResult {
  bill: Bill;
  payments: Payment[];
}

/** What is left once the bill is issued and any cash part is taken. */
export interface QrCollection {
  bill: Bill;
  /** Each is its own QR, shown one after another. */
  parts: TenderDraft[];
  payments: Payment[];
}
export type RoomGuest = components['schemas']['RoomGuestDto'];
