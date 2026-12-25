import { isKioskOrder, isOnlineOrder, type Order } from '@/features/orders';
import type { components } from '@/lib/api/schema';
import type { TableCall } from '../types';

type Booking = components['schemas']['ReservationDto'];

interface Waiting<Kind extends string> {
  kind: Kind;
  key: string;
  tableIds: string[];
  since: string;
}

/** `approve` came from a table's QR code, `online` from the café's web page, `kiosk` from its self-order screen. */
export interface OrderRequest extends Waiting<'approve' | 'online' | 'kiosk' | 'added'> {
  order: Order;
  count: number;
}
export interface CallRequest extends Waiting<TableCall['kind']> {
  call: TableCall;
}
export interface BookingRequest extends Waiting<'booking'> {
  booking: Booking;
}

/** Everything guests are waiting on staff for. */
export type GuestRequest = OrderRequest | CallRequest | BookingRequest;

export interface RequestSources {
  orders: Order[];
  calls: TableCall[];
  bookings?: Booking[];
}

const guestLinesWaiting = (order: Order) =>
  order.items.filter((line) => line.isFromGuest && line.status === 'PENDING');

function orderKind(order: Order): OrderRequest['kind'] {
  if (order.status !== 'PENDING_APPROVAL') return 'added';
  if (isKioskOrder(order)) return 'kiosk';
  return isOnlineOrder(order) ? 'online' : 'approve';
}

/** Orders to confirm, dishes not sent yet, calls and tables asked for, oldest first. */
export function guestRequests({ orders, calls, bookings = [] }: RequestSources): GuestRequest[] {
  const fromOrders = orders.flatMap((order): GuestRequest[] => {
    const lines = guestLinesWaiting(order);
    if (lines.length === 0) return [];
    const kind = orderKind(order);
    const count = lines.reduce((sum, line) => sum + line.quantity, 0);
    return [{ kind, key: order.id, tableIds: order.tableIds, order, count, since: order.openedAt }];
  });
  const fromCalls = calls.map((call): GuestRequest => ({
    kind: call.kind,
    key: call.id,
    tableIds: [call.tableId],
    call,
    since: call.createdAt,
  }));
  const fromBookings = bookings.map((booking): GuestRequest => ({
    kind: 'booking',
    key: booking.id,
    tableIds: [],
    booking,
    since: booking.createdAt,
  }));
  return [...fromOrders, ...fromCalls, ...fromBookings].sort((a, b) =>
    a.since.localeCompare(b.since),
  );
}

/** Online and kiosk orders and bookings have no table to flag. */
export type TableFlag = Exclude<GuestRequest['kind'], 'online' | 'kiosk' | 'booking'>;

/** What a table tile flags, most urgent first. */
export function tableFlags(requests: GuestRequest[], tableId: string): TableFlag[] {
  const rank: TableFlag[] = ['approve', 'BILL', 'WAITER', 'added'];
  const kinds = new Set(requests.filter((r) => r.tableIds.includes(tableId)).map((r) => r.kind));
  return rank.filter((kind) => kinds.has(kind));
}
