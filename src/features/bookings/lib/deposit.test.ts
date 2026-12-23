import { describe, expect, it } from 'vitest';
import type { Booking } from '../types';
import { depositDue, depositMoves } from './deposit';

const booking = (over: Partial<Booking>) =>
  ({ status: 'BOOKED', depositAmount: 0, depositPaid: 0, depositLeft: 0, ...over }) as Booking;
const all = () => true;

describe('depositMoves', () => {
  it('takes money while the guest is expected and gives back what is held', () => {
    expect(depositMoves(booking({}), all)).toEqual(['take']);
    expect(depositMoves(booking({ depositLeft: 500 }), all)).toEqual(['take', 'return']);
  });

  it('keeps money only when the guest is not coming', () => {
    expect(depositMoves(booking({ status: 'NO_SHOW', depositLeft: 500 }), all)).toEqual([
      'return',
      'keep',
    ]);
    expect(depositMoves(booking({ status: 'NO_SHOW' }), all)).toEqual([]);
  });

  it('follows what the person may do', () => {
    const cashier = (code: string) => code === 'payment.take';
    expect(depositMoves(booking({ depositLeft: 500 }), cashier)).toEqual(['take']);
  });
});

describe('depositDue', () => {
  it('is what was asked for and not paid', () => {
    expect(depositDue(booking({ depositAmount: 1000, depositPaid: 400 }))).toBe(600);
    expect(depositDue(booking({ depositAmount: 0, depositPaid: 400 }))).toBe(0);
  });
});
