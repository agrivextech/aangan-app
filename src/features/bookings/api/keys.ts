import type { BookingsQuery } from './use-bookings';

export const bookingKeys = {
  all: () => ['bookings'] as const,
  list: (query: BookingsQuery) => ['bookings', query] as const,
};
