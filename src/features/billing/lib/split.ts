import type { Order, OrderLine } from '@/features/orders';
import type { Bill } from '../types';

export interface SplitLine {
  orderItemId: string;
  quantity: number;
}

/** An order line and how much of it no bill has taken yet. */
export interface BillableLine {
  line: OrderLine;
  left: number;
}

/** What is still to bill: each live line less what earlier bills on the order took. */
export function billableLines(order: Order, bills: Bill[]): BillableLine[] {
  const taken = new Map<string, number>();
  for (const item of bills.flatMap((bill) => bill.items)) {
    if (item.orderItemId) {
      taken.set(item.orderItemId, (taken.get(item.orderItemId) ?? 0) + item.quantity);
    }
  }
  return order.items
    .filter((line) => line.status !== 'CANCELLED')
    .map((line) => ({ line, left: line.quantity - (taken.get(line.id) ?? 0) }))
    .filter((billable) => billable.left > 0);
}

export const countLeft = (billable: BillableLine[]) => billable.reduce((sum, b) => sum + b.left, 0);

/**
 * The lines to send, or undefined for "everything left", which is what the API bills by
 * default. Picking every remaining item is the same as not splitting.
 */
export function splitFrom(
  picked: Map<string, number>,
  billable: BillableLine[],
): SplitLine[] | undefined {
  const lines = billable
    .map(({ line, left }) => ({
      orderItemId: line.id,
      quantity: Math.min(picked.get(line.id) ?? 0, left),
    }))
    .filter((split) => split.quantity > 0);
  const pickedCount = lines.reduce((sum, split) => sum + split.quantity, 0);
  if (lines.length === 0 || pickedCount === countLeft(billable)) return undefined;
  return lines;
}
