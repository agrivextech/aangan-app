import type { Booking } from '../types';
import { isEditable } from './booking-status';

export type DepositMove = 'take' | 'return' | 'keep';

const ENDED: Booking['status'][] = ['CANCELLED', 'NO_SHOW'];

/**
 * What can be done with a booking's deposit. Money is only kept once the guest is not
 * coming; until then it is theirs to spend or take back.
 */
export function depositMoves(booking: Booking, can: (code: string) => boolean): DepositMove[] {
  const isHeld = booking.depositLeft > 0;
  const moves: DepositMove[] = [];
  if (isEditable(booking.status) && can('payment.take')) moves.push('take');
  if (isHeld && can('payment.refund')) moves.push('return');
  if (isHeld && ENDED.includes(booking.status) && can('payment.refund')) moves.push('keep');
  return moves;
}

/** What the guest was asked for and has not paid yet. */
export const depositDue = (booking: Booking) =>
  Math.max(0, booking.depositAmount - booking.depositPaid);
