import { z } from 'zod';
import { fromKathmandu, toKathmandu } from '@/lib/format/kathmandu-time';
import { parseRupees, toRupeesInput } from '@/lib/format/money-input';
import { rupeesField } from '@/lib/format/rupees-field';
import type { Booking, BookingBody } from '../types';

const MAX_DEPOSIT_PAISA = 10_000_000;
export const DURATIONS = ['60', '90', '120', '180', '240'] as const;

export const bookingSchema = z.object({
  guestName: z.string().trim().min(2, 'required').max(80, 'tooLong'),
  guestPhone: z
    .string()
    .trim()
    .regex(/^\+?\d{7,15}$/, 'phone'),
  guests: z.coerce.number<string>().int('number').min(1, 'atLeastOne').max(200, 'tooHigh'),
  date: z.string().min(1, 'required'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'time'),
  durationMinutes: z.enum(DURATIONS),
  tableId: z.string(),
  deposit: rupeesField(MAX_DEPOSIT_PAISA).or(z.literal('')),
  note: z.string().trim().max(300, 'tooLong'),
});

export type BookingValues = z.input<typeof bookingSchema>;
export type BookingParsed = z.output<typeof bookingSchema>;

const toDuration = (minutes: number) =>
  DURATIONS.find((value) => Number(value) === minutes) ?? '90';

const DINNER = '19:00';
const HALF_HOUR = 30;

/** Dinner time, or the next half hour once that has passed today. */
export function usualTime(date: string, now = new Date()): string {
  const today = toKathmandu(now);
  if (date !== today.date || today.time < DINNER) return DINNER;
  const [hours = 0, minutes = 0] = today.time.split(':').map(Number);
  const next = Math.ceil((hours * 60 + minutes) / HALF_HOUR) * HALF_HOUR;
  if (next >= 24 * 60) return '23:59';
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(Math.floor(next / 60))}:${pad(next % 60)}`;
}

export function toBookingValues(booking: Booking | null, date: string): BookingValues {
  const at = booking ? toKathmandu(booking.reservedFor) : { date, time: usualTime(date) };
  return {
    guestName: booking?.guestName ?? '',
    guestPhone: booking?.guestPhone ?? '',
    guests: String(booking?.guests ?? 2),
    ...at,
    durationMinutes: toDuration(booking?.durationMinutes ?? 90),
    tableId: booking?.tableId ?? '',
    deposit: booking?.depositAmount ? toRupeesInput(booking.depositAmount) : '',
    note: booking?.note ?? '',
  };
}

/** Empty choices are sent as null, so an edit can drop the table or the note. */
export function toBookingInput(values: BookingParsed): BookingBody {
  return {
    guestName: values.guestName,
    guestPhone: values.guestPhone,
    guests: values.guests,
    reservedFor: fromKathmandu({ date: values.date, time: values.time }),
    durationMinutes: Number(values.durationMinutes),
    tableId: values.tableId || null,
    depositAmount: parseRupees(values.deposit) ?? 0,
    note: values.note || null,
  };
}
