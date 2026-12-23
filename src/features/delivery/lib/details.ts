import type { DeliveryDetails } from '@/features/orders';
import { parseRupees } from '@/lib/format/money-input';

/** The form as typed. `partnerId` null means the order goes out with our own rider. */
export interface DetailsDraft {
  partnerId: string | null;
  partnerRef: string;
  phone: string;
  name: string;
  customerId: string | null;
  address: string;
  /** The picked customer's saved addresses, offered as one-tap choices. */
  savedAddresses: string[];
  charge: string;
  note: string;
}

export type DetailsProblem = 'phone' | 'address' | 'charge';

export const EMPTY_DRAFT: DetailsDraft = {
  partnerId: null,
  partnerRef: '',
  phone: '',
  name: '',
  customerId: null,
  address: '',
  savedAddresses: [],
  charge: '',
  note: '',
};

const PHONE = /^\+?\d{7,15}$/;
export const cleanPhone = (phone: string) => phone.replace(/[\s-]/g, '');

/** A partner's own rider finds the guest, so only our runs need a phone and address. */
export function detailsProblems(draft: DetailsDraft): DetailsProblem[] {
  const problems: DetailsProblem[] = [];
  const phone = cleanPhone(draft.phone);
  const isOwn = draft.partnerId === null;
  if ((isOwn || phone) && !PHONE.test(phone)) problems.push('phone');
  if (isOwn && !draft.address.trim()) problems.push('address');
  if (draft.charge.trim() && parseRupees(draft.charge) === null) problems.push('charge');
  return problems;
}

const orUndefined = (value: string) => value.trim() || undefined;

export function toDetails(draft: DetailsDraft, customerId?: string): DeliveryDetails {
  return {
    customerId: customerId ?? draft.customerId ?? undefined,
    deliveryPartnerId: draft.partnerId ?? undefined,
    partnerOrderRef: draft.partnerId ? orUndefined(draft.partnerRef) : undefined,
    deliveryPhone: orUndefined(cleanPhone(draft.phone)),
    deliveryAddress: orUndefined(draft.address),
    deliveryCharge: parseRupees(draft.charge) ?? 0,
    note: orUndefined(draft.note),
  };
}
