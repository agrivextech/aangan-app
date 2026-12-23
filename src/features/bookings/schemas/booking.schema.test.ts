import type { Booking } from '../types';
import { bookingSchema, toBookingInput, toBookingValues, usualTime } from './booking.schema';

const booking: Booking = {
  id: 'r1',
  guestName: 'Sita Sharma',
  guestPhone: '9841000000',
  guests: 4,
  reservedFor: '2026-12-24T13:30:00.000Z',
  durationMinutes: 120,
  tableId: null,
  customerId: null,
  depositAmount: 50000,
  depositPaid: 0,
  depositLeft: 0,
  note: null,
  status: 'BOOKED',
  isOnline: false,
  createdAt: '2026-12-01T00:00:00.000Z',
};

describe('usualTime', () => {
  const at = (time: string) => new Date(`2026-12-24T${time}:00+05:45`);

  it('is dinner, or the next half hour once dinner has passed', () => {
    expect(usualTime('2026-12-24', at('12:10'))).toBe('19:00');
    expect(usualTime('2026-12-25', at('21:10'))).toBe('19:00');
    expect(usualTime('2026-12-24', at('21:10'))).toBe('21:30');
    expect(usualTime('2026-12-24', at('23:40'))).toBe('23:59');
  });
});

describe('booking form', () => {
  it('shows the booking in Kathmandu time with the deposit in rupees', () => {
    expect(toBookingValues(booking, '2026-12-01')).toMatchObject({
      date: '2026-12-24',
      time: '19:15',
      durationMinutes: '120',
      deposit: '500',
      tableId: '',
    });
  });

  it('sends the same instant back, with empty choices as null', () => {
    const input = toBookingInput(bookingSchema.parse(toBookingValues(booking, '')));
    expect(input).toMatchObject({
      reservedFor: '2026-12-24T13:30:00.000Z',
      depositAmount: 50000,
      tableId: null,
      note: null,
      guests: 4,
    });
  });

  it('starts a new booking on the chosen day with no deposit', () => {
    const values = toBookingValues(null, '2026-12-25');
    expect(values).toMatchObject({ date: '2026-12-25', time: '19:00', deposit: '' });
    expect(
      toBookingInput(
        bookingSchema.parse({ ...values, guestName: 'Ram', guestPhone: '+9779800000000' }),
      ).depositAmount,
    ).toBe(0);
  });

  it('rejects a phone number with letters', () => {
    const result = bookingSchema.safeParse({
      ...toBookingValues(booking, ''),
      guestPhone: '98410abc',
    });
    expect(result.error?.issues[0]?.message).toBe('phone');
  });
});
