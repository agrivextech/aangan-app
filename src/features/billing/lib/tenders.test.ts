import { describe, expect, it } from 'vitest';
import { findRooms } from './find-rooms';
import { depositTender, roomTender, sharesPaid, toTender } from './tenders';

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

describe('a bill put on a hotel room', () => {
  const guest = {
    folioId: 'f1',
    room: '204',
    guest: 'Emma Wilson',
    guests: 2,
    mealPlan: 'CP' as const,
    due: 0,
    paymentMethodId: 'room',
  };

  it('names the guest bill and takes no money now', () => {
    const part = roomTender(guest, { clientId: 'c1', name: 'Room 204', amount: 1500 });
    expect(toTender(part)).toEqual({
      clientId: 'c1',
      paymentMethodId: 'room',
      amount: 1500,
      folioId: 'f1',
    });
  });

  it('finds a guest by the start of the room number or part of the name', () => {
    const rooms = [guest, { ...guest, folioId: 'f2', room: '104', guest: 'Hari Thapa' }];
    expect(findRooms(rooms, '04')).toEqual([]);
    expect(findRooms(rooms, '20')).toEqual([guest]);
    expect(findRooms(rooms, 'WIL')).toEqual([guest]);
    expect(findRooms(rooms, ' ')).toHaveLength(2);
  });
});
