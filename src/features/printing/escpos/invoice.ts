import { formatMoney } from '@/lib/format/money';
import { toKathmandu } from '@/lib/format/kathmandu-time';
import type { Ticket } from '../types';
import { type PaperWidth, Receipt } from './receipt';

type Lines = (receipt: Receipt, ticket: Ticket) => void;

const money = (paisa: number) => formatMoney(paisa, { withPrefix: false });

const optional = (receipt: Receipt, label: string, value?: string | null) => {
  if (value) receipt.pair(label, value);
};

const seller: Lines = (r, { seller: from, header, heading, copyLabel }) => {
  r.text(from.name ?? from.branch, { align: 'center', bold: true, large: true });
  if (from.address) r.text(from.address, { align: 'center' });
  if (from.phone) r.text(`Phone ${from.phone}`, { align: 'center' });
  if (from.pan) r.text(`PAN ${from.pan}`, { align: 'center' });
  if (header) r.text(header, { align: 'center' });
  r.feed().text(heading, { align: 'center', bold: true });
  if (copyLabel) r.text(copyLabel, { align: 'center' });
};

const document: Lines = (r, t) => {
  r.pair(t.kind === 'BILL' ? 'Invoice no.' : 'Credit note no.', t.number);
  r.pair('Fiscal year', t.fiscalYear).pair('Date (BS)', t.dateBs).pair('Date (AD)', t.dateAd);
  if (t.reference) {
    r.pair('Against invoice', t.reference.billNumber);
    r.pair('Invoice date (BS)', t.reference.billDateBs);
    r.text(`Reason: ${t.reference.reason}`);
  }
  optional(r, 'Buyer', t.buyer.name);
  optional(r, 'Buyer PAN', t.buyer.pan);
  optional(r, 'Address', t.buyer.address);
  optional(r, 'Phone', t.buyer.phone);
};

const items: Lines = (r, t) => {
  r.pair('Item', 'Amount', { bold: true }).rule();
  for (const item of t.items) {
    r.pair(item.name, money(item.amount));
    const less = item.discount ? ` less ${money(item.discount)}` : '';
    r.text(`${item.quantity} x ${money(item.unitPrice)}${less}`, { indent: 2 });
  }
};

const totals: Lines = (r, { kind, totals: sums, totalInWords }) => {
  const rows: [string, number][] = [
    ['Discount', -sums.discount],
    ['Service charge', sums.serviceCharge],
    ['Taxable amount', sums.vat ? sums.taxable : 0],
    ['Non-taxable amount', sums.exempt],
    [`VAT ${sums.vatRateBp / 100}%`, sums.vat],
    ['Delivery', sums.delivery],
    ['Rounding', sums.rounding],
  ];
  r.pair('Subtotal', money(sums.subtotal));
  for (const [label, value] of rows) if (value !== 0) r.pair(label, money(value));
  r.pair(kind === 'BILL' ? 'Total' : 'Total credited', `Rs ${money(sums.total)}`, { bold: true });
  r.text(totalInWords);
};

/** The guest signs for what goes on their room; the hotel keeps the slip. */
const roomSlip = (r: Receipt, room: string) =>
  r.pair('Room', room).feed(3).rule().text('Guest signature');

const footer: Lines = (r, t) => {
  const label = t.kind === 'BILL' ? 'Paid by' : 'Refunded by';
  const { date, time } = toKathmandu(t.printedAt);
  for (const { method, amount } of t.payments) r.pair(`${label} ${method}`, money(amount));
  for (const { room } of t.payments) if (room) roomSlip(r, room);
  optional(r, 'Cashier', t.cashier);
  r.pair('Printed by', t.printedBy).pair('Printed at', `${date} ${time}`);
  if (t.footer) r.rule().text(t.footer, { align: 'center' });
};

/** The IRD layout: seller and PAN, serial and both dates, lines, VAT apart, total in words. */
export function invoiceBytes(ticket: Ticket, paper: PaperWidth): Uint8Array {
  const receipt = new Receipt(paper);
  [seller, document, items, totals, footer].forEach((part, index) => {
    if (index) receipt.rule();
    part(receipt, ticket);
  });
  return receipt.feed(3).cut().toBytes();
}
