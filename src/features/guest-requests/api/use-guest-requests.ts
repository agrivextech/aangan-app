import { useCan } from '@/features/auth';
import { useOpenOrders } from '@/features/orders';
import { guestRequests } from '../lib/requests';
import { useBookingRequests } from './use-booking-requests';
import { useTableCalls } from './use-table-calls';

/** What guests are waiting on, as far as this person may answer; empty for everyone else. */
export function useGuestRequests() {
  const can = useCan();
  const canTake = can('order.take');
  const orders = useOpenOrders(canTake);
  const calls = useTableCalls(canTake);
  const bookings = useBookingRequests(can('reservation.manage'));
  return guestRequests({
    orders: canTake ? (orders.data ?? []) : [],
    calls: calls.data ?? [],
    bookings: bookings.data,
  });
}
