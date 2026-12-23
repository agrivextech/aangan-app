import type { BookingMove, BookingStatus } from '../types';

/** The moves the API allows; anything else is refused. */
export const NEXT_STATUSES: Record<BookingStatus, BookingMove[]> = {
  BOOKED: ['CONFIRMED', 'SEATED', 'CANCELLED', 'NO_SHOW'],
  CONFIRMED: ['SEATED', 'CANCELLED', 'NO_SHOW'],
  SEATED: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
};

const HOLDING: BookingStatus[] = ['BOOKED', 'CONFIRMED', 'SEATED'];

/** Bookings that still hold their table; only these can be edited. */
export const isEditable = (status: BookingStatus) => HOLDING.includes(status);

export type BookingEnding = Extract<BookingMove, 'CANCELLED' | 'NO_SHOW'>;

/** Final moves that free the table for good; they ask before running. */
export const isEnding = (status: BookingMove): status is BookingEnding =>
  status === 'CANCELLED' || status === 'NO_SHOW';
