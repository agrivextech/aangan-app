import { toKathmandu } from '@/lib/format/kathmandu-time';
import type { PrintableKot, PrintableKotLine } from '../types';
import { type PaperWidth, Receipt } from './receipt';

const TYPE_LABEL = { DINE_IN: 'Dine in', TAKEAWAY: 'Takeaway', DELIVERY: 'Delivery' } as const;

function dish(receipt: Receipt, line: PrintableKotLine) {
  receipt.text(`${line.quantity} x ${line.name}`, { bold: true, large: true });
  if (line.combo) receipt.text(`In ${line.combo}`, { indent: 3 });
  for (const addon of line.addons) receipt.text(`+ ${addon}`, { indent: 3 });
  if (line.note) receipt.text(`Note: ${line.note}`, { indent: 3 });
}

/** Big and short: where it goes and what to cook. Offline there is no number yet. */
export function kotBytes(kot: PrintableKot, paper: PaperWidth): Uint8Array {
  const receipt = new Receipt(paper);
  const where = kot.tables.length ? `Table ${kot.tables.join(', ')}` : TYPE_LABEL[kot.orderType];
  const title = kot.number === null ? 'Offline KOT' : `KOT ${kot.number}`;
  receipt.text(title, { align: 'center', bold: true, large: true });
  receipt.text(where, { align: 'center', bold: true, large: true });
  const order = kot.orderNumber === null ? '' : `Order ${kot.orderNumber}`;
  receipt.pair(kot.partner ? `${order} ${kot.partner}` : order, toKathmandu(kot.createdAt).time);
  receipt.rule();
  kot.items.filter(({ status }) => status !== 'CANCELLED').forEach((line) => dish(receipt, line));
  if (kot.orderNote) receipt.rule().text(`Note: ${kot.orderNote}`, { bold: true });
  return receipt.feed(3).cut().toBytes();
}
