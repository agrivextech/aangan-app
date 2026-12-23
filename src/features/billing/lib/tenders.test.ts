import { describe, expect, it } from 'vitest';
import { depositTender, sharesPaid, toTender } from './tenders';

const held = {
  reservationId: 'r1',
  paymentMethodId: 'deposit',
  guestName: 'Sita',
  guestPhone: '9841000000',
  reservedFor: '2026-12-24T13:30:00.000Z',
  tableId: null,
  tableName: null,
  amount: 2000,
};
const options = { clientId: 'c1', name: 'Deposit from Sita', remaining: 1500 };

describe('a deposit paying a bill', () => {
  it('covers what is left and no more than the guest paid', () => {
    expect(depositTender(held, options).amount).toBe(1500);
    expect(depositTender(held, { ...options, remaining: 5000 }).amount).toBe(2000);
  });

  it('names the booking and nothing the guest hands over now', () => {
    expect(toTender(depositTender(held, options))).toEqual({
      clientId: 'c1',
      paymentMethodId: 'deposit',
      amount: 1500,
      reservationId: 'r1',
    });
  });

  it('is not one guest’s share of a divided bill', () => {
    expect(sharesPaid([depositTender(held, options)])).toBe(0);
  });
});
