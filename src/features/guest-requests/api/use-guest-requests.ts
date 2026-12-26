import { useCan } from '@/features/auth';
import { useOpenOrders } from '@/features/orders';
import { guestRequests } from '../lib/requests';
import { useBookingRequests } from './use-booking-requests';
import { useTableCalls } from './use-table-calls';

/** What guests are waiting on, as far as this person may answer; empty for everyone else. */
export function useGuestRequests() {
  const can = useCan();
  const canAnswer = can('order.edit');
  const orders = useOpenOrders(canAnswer);
  const calls = useTableCalls(canAnswer);
  const bookings = useBookingRequests(can('reservation.edit'));
  return guestRequests({
    orders: canAnswer ? (orders.data ?? []) : [],
    calls: calls.data ?? [],
    bookings: bookings.data,
  });
}
