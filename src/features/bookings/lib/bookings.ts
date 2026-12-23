import type { Table } from '@/features/tables';
import type { Booking, BookingStatus } from '../types';

export const VIEWS = ['expected', 'seated', 'ended'] as const;
export type BookingView = (typeof VIEWS)[number];

const VIEW_OF: Record<BookingStatus, BookingView> = {
  BOOKED: 'expected',
  CONFIRMED: 'expected',
  SEATED: 'seated',
  COMPLETED: 'ended',
  CANCELLED: 'ended',
  NO_SHOW: 'ended',
};

export const viewOf = (booking: Booking) => VIEW_OF[booking.status];

export const inView = (bookings: Booking[], view: BookingView | null) =>
  view ? bookings.filter((booking) => viewOf(booking) === view) : bookings;

/** Guests still to come, for the kitchen and the door to plan by. */
export function expectedGuests(bookings: Booking[]) {
  const expected = inView(bookings, 'expected');
  return {
    bookings: expected.length,
    guests: expected.reduce((sum, booking) => sum + booking.guests, 0),
  };
}

/** Tables the guests can sit at now, with the one they booked first. */
export function seatChoices(tables: Table[], booking: Booking): Table[] {
  const open = tables.filter((table) => table.status === 'FREE' || table.status === 'RESERVED');
  const booked = open.filter((table) => table.id === booking.tableId);
  return [...booked, ...open.filter((table) => table.id !== booking.tableId)];
}
