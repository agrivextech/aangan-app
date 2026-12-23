import { describe, expect, it } from 'vitest';
import type { Customer, PaymentMethod } from '../types';
import { discountAmount, discountCeiling, previewBody } from './adjustments';
import {
  changeOf,
  collectedBy,
  paidBy,
  quickCash,
  remainingAfter,
  shareOf,
  splitByQr,
  type TenderDraft,
  toTender,
  usableMethods,
} from './tenders';

const method = (type: PaymentMethod['type'], over: Partial<PaymentMethod> = {}): PaymentMethod => ({
  id: type,
  name: type,
  type,
  sortOrder: 0,
  isActive: true,
  enabled: true,
  ...over,
});
const tender = (over: Partial<TenderDraft>): TenderDraft => ({
  clientId: 'c',
  method: method('CASH'),
  amount: 0,
  ...over,
});

describe('adjustments', () => {
  it('sends points only with a customer', () => {
    expect(previewBody({ redeemPoints: 50 })).toEqual({
      discount: undefined,
      couponCode: undefined,
      customerId: undefined,
      redeemPoints: undefined,
    });
    const customer = { id: 'cu' } as Customer;
    expect(previewBody({ customer, redeemPoints: 50 })).toMatchObject({
      customerId: 'cu',
      redeemPoints: 50,
    });
  });

  it('works out discount amounts and the limit', () => {
    expect(discountAmount({ type: 'PERCENT', value: 1000, reason: 'r' }, 70000)).toBe(7000);
    expect(discountAmount({ type: 'AMOUNT', value: 5000, reason: 'r' }, 70000)).toBe(5000);
    expect(discountCeiling(70000, 1500)).toBe(10500);
  });
});

describe('tenders', () => {
  it('tracks what is left and the change to give', () => {
    const tenders = [
      tender({ amount: 50000, tendered: 100000 }),
      tender({ method: method('CARD'), amount: 20000 }),
    ];
    expect(paidBy(tenders)).toBe(70000);
    expect(remainingAfter(78300, tenders)).toBe(8300);
    expect(remainingAfter(60000, tenders)).toBe(0);
    expect(tenders.map(changeOf)).toEqual([50000, 0]);
  });
});

describe('shareOf', () => {
  it('adds up to the bill, whatever the rounding', () => {
    const shares: number[] = [];
    for (let left = 3, due = 100050; left > 0; left--) {
      const share = shareOf(due, left);
      shares.push(share);
      due -= share;
    }
    expect(shares).toEqual([33400, 33300, 33350]);
  });

  it('never asks for more than is left', () => {
    expect(shareOf(150, 5)).toBe(100);
    expect(shareOf(50, 5)).toBe(50);
  });
});

describe('tips', () => {
  it('keeps the tip apart from the bill and out of the change', () => {
    const cash = tender({ amount: 45000, tip: 2000, tendered: 50000 });
    expect(paidBy([cash])).toBe(45000);
    expect(collectedBy([cash])).toBe(47000);
    expect(changeOf(cash)).toBe(3000);
    expect(toTender(cash)).toMatchObject({ amount: 45000, tip: 2000, tendered: 50000 });
  });
});

describe('what the till sends', () => {
  it('suggests the exact amount and round notes', () => {
    expect(quickCash(78300)).toEqual([78300, 80000, 100000]);
    expect(quickCash(50000)).toEqual([50000, 100000]);
  });

  it('sends cash handed over only for cash, and trims references', () => {
    expect(toTender(tender({ amount: 100, tendered: 500 }))).toMatchObject({ tendered: 500 });
    expect(toTender(tender({ amount: 100, tendered: 100 })).tendered).toBeUndefined();
    const card = toTender(
      tender({ method: method('CARD'), amount: 100, tendered: 500, reference: ' ' }),
    );
    expect(card).toMatchObject({
      paymentMethodId: 'CARD',
      tendered: undefined,
      reference: undefined,
    });
  });

  it('lists enabled methods in order', () => {
    const methods = [
      method('CARD', { sortOrder: 2 }),
      method('CASH', { sortOrder: 1 }),
      method('BANK', { enabled: false }),
    ];
    expect(usableMethods(methods).map((m) => m.type)).toEqual(['CASH', 'CARD']);
  });
});

describe('splitByQr', () => {
  it('takes cash at once and leaves the QR parts for the guest', () => {
    const cash = tender({ clientId: 'a', amount: 500 });
    const qr = tender({ clientId: 'b', amount: 700, method: method('FONEPAY') });
    expect(splitByQr([cash, qr], ['FONEPAY'])).toEqual({ direct: [cash], byQr: [qr] });
  });

  it('records Fonepay by hand where no QR is set up', () => {
    const qr = tender({ method: method('FONEPAY') });
    expect(splitByQr([qr], [])).toEqual({ direct: [qr], byQr: [] });
  });
});
