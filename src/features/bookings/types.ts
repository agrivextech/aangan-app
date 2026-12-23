import type { components } from '@/lib/api/schema';
import type { BookingView } from './lib/bookings';

type Schemas = components['schemas'];

export type Booking = Schemas['ReservationDto'];
export type BookingStatus = Booking['status'];
/** A booking is never put back to "booked". */
export type BookingMove = Exclude<BookingStatus, 'BOOKED'>;
export type DepositInput = Schemas['DepositMoneyDto'];

type Create = Schemas['CreateReservationDto'];
/** An edit can clear the table or the note, so both may go out as null. */
export type BookingBody = Omit<Create, 'tableId' | 'note' | 'customerId'> &
  Pick<Schemas['UpdateReservationDto'], 'tableId' | 'note'>;

/** `deposits` leaves the day aside: every booking whose deposit is still held. */
export type BookingFilter = BookingView | 'deposits' | null;
