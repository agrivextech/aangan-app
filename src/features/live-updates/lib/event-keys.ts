import type { QueryKey } from '@tanstack/react-query';
import { approvalKeys } from '@/features/approvals';
import { attendanceKeys } from '@/features/attendance';
import { billKeys } from '@/features/billing';
import { bookingKeys } from '@/features/bookings';
import { hotelKeys } from '@/features/hotel';
import { kitchenKeys } from '@/features/kitchen';
import { posMenuKeys } from '@/features/menu';
import { notificationKeys } from '@/features/notifications';
import { orderKeys } from '@/features/orders';
import { qrKeys } from '@/features/qr-payments';
import { bookingKeys as requestKeys, callKeys } from '@/features/guest-requests';
import { shelfKeys } from '@/features/stock';
import { FLOOR_KEY } from '@/features/tables';

/** What each API event makes stale. Orders move tables, so they refresh the floor too. */
export const EVENT_KEYS: Readonly<Record<string, readonly QueryKey[]>> = {
  'order.updated': [orderKeys.all(), FLOOR_KEY],
  'table.updated': [FLOOR_KEY],
  'kot.created': [kitchenKeys.all()],
  'kot.updated': [kitchenKeys.all()],
  'menu_item.updated': [posMenuKeys.all()],
  'notification.created': [notificationKeys.all(), shelfKeys.requests(), approvalKeys.all()],
  'table_call.updated': [callKeys.all()],
  'reservation.updated': [requestKeys.all(), bookingKeys.all(), billKeys.deposits()],
  'attendance.updated': [attendanceKeys.all()],
  'hotel.updated': [hotelKeys.all(), billKeys.rooms()],
  'qr_payment.updated': [qrKeys.all()],
};

/** After a gap in the connection any of these may have changed. */
export const RECONNECT_KEYS: readonly QueryKey[] = uniqueKeys(Object.values(EVENT_KEYS).flat());

export function uniqueKeys(keys: readonly QueryKey[]): QueryKey[] {
  const seen = new Map(keys.map((key) => [JSON.stringify(key), key]));
  return [...seen.values()];
}
