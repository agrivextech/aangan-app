import { describe, expect, it } from 'vitest';
import type { PurchaseOrder, StockRequest } from '../types';
import { toArrival, toArrivedRows, toPurchase } from './arrival';

const order = {
  id: 'po',
  supplierId: 'dairy',
  lines: [
    { stockItemId: 'milk', quantity: 10_000, receivedQuantity: 4_000, unitCost: 9_050 },
    { stockItemId: 'curd', quantity: 2_000, receivedQuantity: 2_000, unitCost: 12_000 },
  ],
} as PurchaseOrder;
const bill = { photoFileIds: ['page'], invoiceNo: ' 81 ', vat: '', today: '2026-12-23' };

describe('goods from a supplier', () => {
  it('starts at what is still to come', () => {
    expect(toArrivedRows(order)).toEqual([
      { stockItemId: 'milk', quantity: '6', unitCost: '90.50', expiresOn: '' },
      { stockItemId: 'curd', quantity: '0', unitCost: '120', expiresOn: '' },
    ]);
  });

  it('bills only what came', () => {
    expect(toPurchase(order, toArrivedRows(order), bill)).toEqual({
      purchaseOrderId: 'po',
      supplierId: 'dairy',
      supplierInvoiceNo: '81',
      invoiceDate: '2026-12-23',
      vatAmount: 0,
      photoFileIds: ['page'],
      lines: [{ stockItemId: 'milk', quantity: 6_000, unitCost: 9_050, expiresOn: undefined }],
    });
  });

  it('waits for amounts it can read', () => {
    const rows = toArrivedRows(order);
    expect(toPurchase(order, [{ ...rows[0]!, unitCost: 'x' }], bill)).toBeNull();
    expect(toPurchase(order, [{ ...rows[0]!, quantity: 'six' }], bill)).toBeNull();
    expect(toPurchase(order, [rows[1]!], bill)).toBeNull();
    expect(toPurchase(order, rows, { ...bill, vat: '1.x' })).toBeNull();
  });
});

describe('items from the store', () => {
  const request = {
    lines: [
      { stockItemId: 'milk', quantity: 5_000, sent: 4_000 },
      { stockItemId: 'salt', quantity: 1_000, sent: 1_000 },
      { stockItemId: 'oil', quantity: 1_000, sent: 0 },
    ],
  } as StockRequest;

  it('tells only what came up short', () => {
    expect(toArrival(request, { milk: '3.5', salt: '1' })).toEqual({
      lines: [{ stockItemId: 'milk', receivedQuantity: 3_500 }],
    });
  });

  it('refuses more than was sent, or an empty box', () => {
    expect(toArrival(request, { milk: '5', salt: '1' })).toBeNull();
    expect(toArrival(request, { milk: '4', salt: '' })).toBeNull();
  });
});
