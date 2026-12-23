import { useState } from 'react';
import { parseRupees, toRupeesInput } from '@/lib/format/money-input';
import { newClientId } from '@/lib/utils/client-id';
import {
  collected,
  needsReference,
  paidBy,
  remainingAfter,
  sharesPaid,
  shareOf,
  takesTip,
  type TenderDraft,
} from '../lib/tenders';
import type { PaymentMethod } from '../types';

export interface EntryOptions {
  due: number;
  methods: PaymentMethod[];
  /** Credit sales need a customer on the bill. */
  hasCustomer: boolean;
  /** Collected with an automatic QR, which brings its own reference. */
  qrMethodIds: string[];
}

/** One tender being entered, on top of any already added for a split payment. */
export function usePaymentEntry({ due, methods, hasCustomer, qrMethodIds }: EntryOptions) {
  const [tenders, setTenders] = useState<TenderDraft[]>([]);
  const [guests, setGuests] = useState(1);
  const [methodId, setMethodId] = useState(methods[0]?.id);
  const fields = useEntryFields();
  const method = methods.find((m) => m.id === methodId);
  const remaining = remainingAfter(due, tenders);
  const share = shareOf(remaining, guests - sharesPaid(tenders));
  const amount = fields.amountText === null ? share : (parseRupees(fields.amountText) ?? 0);
  const current = method && amount > 0 ? fields.draft(method, amount) : null;
  const issue = problemWith(current, remaining, hasCustomer);
  const isReady = !!current && !issue;
  return {
    ...fields,
    method,
    isQr: !!method && qrMethodIds.includes(method.id),
    pick: (id: string) => (setMethodId(id), fields.reset()),
    isUsable: (m: PaymentMethod) => m.type !== 'CUSTOMER_CREDIT' || hasCustomer,
    amountText: fields.amountText ?? toRupeesInput(share),
    amount,
    current,
    remaining,
    tenders,
    guests,
    setGuests,
    issue,
    paid: paidBy(tenders),
    canSplit: isReady && amount < remaining,
    canPay: isReady ? amount === remaining : !issue && remaining === 0 && tenders.length > 0,
    add: () => isReady && (setTenders([...tenders, current]), fields.reset()),
    /** Straight in as its own part: how much a deposit covers is not typed. */
    addPart: (part: TenderDraft) => (setTenders([...tenders, part]), fields.reset()),
    remove: (clientId: string) => setTenders(tenders.filter((t) => t.clientId !== clientId)),
    all: () => (isReady ? [...tenders, current] : tenders),
  };
}

export type PaymentEntry = ReturnType<typeof usePaymentEntry>;

/** The typed fields; the client id stays put until the tender is added, so a retry reuses it. */
function useEntryFields() {
  // Null follows what is left to pay, or one guest's share of it, so a new discount updates it until someone types.
  const [amountText, setAmountText] = useState<string | null>(null);
  const [receivedText, setReceivedText] = useState('');
  const [tipText, setTipText] = useState('');
  const [reference, setReference] = useState('');
  const [clientId, setClientId] = useState(newClientId);
  const received = receivedText ? parseRupees(receivedText) : null;
  return {
    amountText,
    setAmountText,
    receivedText,
    setReceivedText,
    tipText,
    setTipText,
    reference,
    setReference,
    reset: () => {
      setAmountText(null);
      setReceivedText('');
      setTipText('');
      setReference('');
      setClientId(newClientId());
    },
    draft: (method: PaymentMethod, amount: number): TenderDraft => ({
      clientId,
      method,
      amount,
      tip: takesTip(method.type) ? (parseRupees(tipText) ?? 0) : 0,
      tendered: method.type === 'CASH' && received !== null ? received : undefined,
      reference,
    }),
  };
}

export type EntryIssue = 'tooMuch' | 'cashShort' | 'referenceNeeded' | 'customerNeeded' | null;

function problemWith(
  current: TenderDraft | null,
  remaining: number,
  hasCustomer: boolean,
): EntryIssue {
  if (!current) return null;
  if (current.amount > remaining) return 'tooMuch';
  if (current.tendered !== undefined && current.tendered < collected(current)) return 'cashShort';
  if (needsReference(current.method.type) && !current.reference?.trim()) return 'referenceNeeded';
  if (current.method.type === 'CUSTOMER_CREDIT' && !hasCustomer) return 'customerNeeded';
  return null;
}
