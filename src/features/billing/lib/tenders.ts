import type { components } from '@/lib/api/schema';
import type { HeldDeposit, MethodType, PaymentMethod, RoomGuest } from '../types';

export interface TenderDraft {
  clientId: string;
  method: Pick<PaymentMethod, 'id' | 'name' | 'type'>;
  amount: number;
  /** For the staff, on top of the amount. */
  tip?: number;
  /** Cash handed over, when it is more than the amount and tip. */
  tendered?: number;
  reference?: string;
  /** The booking whose deposit pays this part. */
  reservationId?: string;
  /** The hotel guest whose bill this part goes on. */
  folioId?: string;
}

type Tender = components['schemas']['TenderDto'];

const RUPEE = 100;
const NOTES = [100, 500, 1000].map((rupees) => rupees * RUPEE);
const QUICK_CASH_COUNT = 4;

export const paidBy = (tenders: TenderDraft[]) => tenders.reduce((sum, t) => sum + t.amount, 0);

/** What the guest hands over for this part, tip included. */
export const collected = ({ amount, tip = 0 }: Pick<TenderDraft, 'amount' | 'tip'>) => amount + tip;

/** Guests who have paid their share; a deposit was paid earlier and is nobody's turn. */
export const sharesPaid = (tenders: TenderDraft[]) =>
  tenders.filter((tender) => !tender.reservationId).length;

export const collectedBy = (tenders: TenderDraft[]) =>
  tenders.reduce((sum, t) => sum + collected(t), 0);

export const remainingAfter = (due: number, tenders: TenderDraft[]) =>
  Math.max(0, due - paidBy(tenders));

/** One guest's part in whole rupees; the last guest pays whatever is left. */
export function shareOf(remaining: number, guestsLeft: number): number {
  if (guestsLeft <= 1) return remaining;
  const share = Math.round(remaining / guestsLeft / RUPEE) * RUPEE;
  return Math.min(remaining, Math.max(RUPEE, share));
}

export const changeOf = (tender: TenderDraft) =>
  Math.max(0, (tender.tendered ?? 0) - collected(tender));

/** The exact amount, then the next round notes a guest is likely to hand over. */
export function quickCash(amount: number): number[] {
  const rounded = NOTES.map((note) => Math.ceil(amount / note) * note);
  return [...new Set([amount, ...rounded])].filter((n) => n > 0).slice(0, QUICK_CASH_COUNT);
}

/** Vouchers are looked up by code; the API refuses one without it. */
export const needsReference = (type: MethodType) => type === 'GIFT_VOUCHER';

export const takesReference = (type: MethodType) => !['CASH', 'CUSTOMER_CREDIT'].includes(type);

/** Credit and vouchers bring no money in, so there is nothing to give the staff. */
export const takesTip = (type: MethodType) => !['CUSTOMER_CREDIT', 'GIFT_VOUCHER'].includes(type);

export function toTender(draft: TenderDraft): Tender {
  const { clientId, method, amount, tip, tendered, reference, reservationId, folioId } = draft;
  return {
    clientId,
    paymentMethodId: method.id,
    amount,
    tip: tip || undefined,
    tendered: method.type === 'CASH' && changeOf(draft) > 0 ? tendered : undefined,
    reference: reference?.trim() || undefined,
    reservationId,
    folioId,
  };
}

/** Pays as much of what is left as the deposit covers. */
export const depositTender = (
  held: HeldDeposit,
  { clientId, name, remaining }: { clientId: string; name: string; remaining: number },
): TenderDraft => ({
  clientId,
  method: { id: held.paymentMethodId, name, type: 'DEPOSIT' },
  amount: Math.min(held.amount, remaining),
  reservationId: held.reservationId,
});

/** Goes on the guest's bill, to be paid when they leave. */
export const roomTender = (
  { folioId, paymentMethodId }: RoomGuest,
  { clientId, name, amount }: { clientId: string; name: string; amount: number },
): TenderDraft => ({
  clientId,
  method: { id: paymentMethodId, name, type: 'ROOM' },
  amount,
  folioId,
});

/** Parts collected with an automatic QR wait for the guest; the rest is taken at once. */
export function splitByQr(tenders: TenderDraft[], qrMethodIds: string[]) {
  const isQr = (tender: TenderDraft) => qrMethodIds.includes(tender.method.id);
  return {
    direct: tenders.filter((tender) => !isQr(tender)),
    byQr: tenders.filter(isQr),
  };
}

/** Enabled methods in the order the back office set. */
export function usableMethods(methods: PaymentMethod[]): PaymentMethod[] {
  return methods.filter((m) => m.enabled && m.isActive).sort((a, b) => a.sortOrder - b.sortOrder);
}
