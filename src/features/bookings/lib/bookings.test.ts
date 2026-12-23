import { describe, expect, it } from 'vitest';
import type { Table } from '@/features/tables';
import type { Booking } from '../types';
import { expectedGuests, inView, seatChoices } from './bookings';

const booking = (over: Partial<Booking>) =>
  ({ id: 'b', guests: 2, status: 'BOOKED', tableId: null, ...over }) as Booking;
const table = (id: string, status: Table['status']) => ({ id, status }) as Table;

describe('bookings', () => {
  const day = [
    booking({ status: 'BOOKED', guests: 4 }),
    booking({ status: 'CONFIRMED', guests: 3 }),
    booking({ status: 'SEATED' }),
    booking({ status: 'NO_SHOW' }),
  ];

  it('sorts bookings by whether the guests are still to come', () => {
    expect(inView(day, 'expected')).toHaveLength(2);
    expect(inView(day, 'ended')).toHaveLength(1);
    expect(inView(day, null)).toHaveLength(4);
  });

  it('counts only guests still to come', () => {
    expect(expectedGuests(day)).toEqual({ bookings: 2, guests: 7 });
  });

  it('offers open tables, the booked one first', () => {
    const tables = [table('a', 'FREE'), table('b', 'OCCUPIED'), table('c', 'RESERVED')];
    const ids = seatChoices(tables, booking({ tableId: 'c' })).map((t) => t.id);
    expect(ids).toEqual(['c', 'a']);
  });
});
