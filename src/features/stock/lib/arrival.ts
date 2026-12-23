import { parseRupees, toRupeesInput } from '@/lib/format/money-input';
import { parseQuantity, toQuantityInput } from '@/lib/format/quantity';
import type { ArrivalInput, PurchaseInput, PurchaseOrder, StockRequest } from '../types';

/** What is typed for one ordered item as it comes off the van. */
export interface ArrivedRow {
  stockItemId: string;
  quantity: string;
  unitCost: string;
  expiresOn: string;
}

/** Starts at what is still to come, at the price agreed. */
export const toArrivedRows = (order: PurchaseOrder): ArrivedRow[] =>
  order.lines.map((line) => ({
    stockItemId: line.stockItemId,
    quantity: toQuantityInput(Math.max(0, line.quantity - line.receivedQuantity)),
    unitCost: toRupeesInput(line.unitCost),
    expiresOn: '',
  }));

/** Pages of one paper bill. */
export const MAX_PHOTOS = 6;

export interface BillDetails {
  photoFileIds: string[];
  invoiceNo: string;
  vat: string;
  today: string;
}

/** The bill to record, or null while an amount cannot be read or nothing came. */
export function toPurchase(
  order: PurchaseOrder,
  rows: ArrivedRow[],
  { invoiceNo, vat, today, photoFileIds }: BillDetails,
): PurchaseInput | null {
  const vatAmount = vat.trim() ? parseRupees(vat) : 0;
  const lines = rows
    .filter((row) => row.quantity.trim() !== '' && parseQuantity(row.quantity) !== 0)
    .map((row) => ({
      stockItemId: row.stockItemId,
      quantity: parseQuantity(row.quantity),
      unitCost: parseRupees(row.unitCost),
      expiresOn: row.expiresOn || undefined,
    }));
  const isReadable = lines.every((line) => line.quantity !== null && line.unitCost !== null);
  if (vatAmount === null || !lines.length || !isReadable) return null;
  return {
    purchaseOrderId: order.id,
    supplierId: order.supplierId,
    supplierInvoiceNo: invoiceNo.trim() || undefined,
    invoiceDate: today,
    vatAmount,
    photoFileIds,
    lines: lines as PurchaseInput['lines'],
  };
}

/** Only what came up short is told; null when an amount is unreadable or more than was sent. */
export function toArrival(
  request: StockRequest,
  arrived: Record<string, string>,
): ArrivalInput | null {
  const rows = sentLines(request).map((line) => ({
    stockItemId: line.stockItemId,
    sent: line.sent ?? 0,
    receivedQuantity: parseQuantity(arrived[line.stockItemId] ?? ''),
  }));
  const lines = [];
  for (const { stockItemId, sent, receivedQuantity } of rows) {
    if (receivedQuantity === null || receivedQuantity > sent) return null;
    if (receivedQuantity < sent) lines.push({ stockItemId, receivedQuantity });
  }
  return { lines };
}

export const sentLines = (request: StockRequest) =>
  request.lines.filter((line) => (line.sent ?? 0) > 0);
