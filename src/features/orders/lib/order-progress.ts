import type { Order, OrderLine } from '../types';

export type KitchenProgress = 'notSent' | 'cooking' | 'ready' | 'handedOver';
export type PaymentProgress = 'unpaid' | 'billed' | 'paid';

const AWAITING: OrderLine['status'][] = ['SENT', 'PREPARING', 'READY'];

/** Where the food stands: ready only when every sent item is. */
export function kitchenProgress(order: Order): KitchenProgress {
  const live = order.items.filter((line) => line.status !== 'CANCELLED');
  const awaiting = live.filter((line) => AWAITING.includes(line.status));
  if (awaiting.length > 0) {
    return awaiting.every((line) => line.status === 'READY') ? 'ready' : 'cooking';
  }
  return live.some((line) => line.status === 'SERVED') ? 'handedOver' : 'notSent';
}

export const canHandOver = (order: Order) =>
  order.items.some((line) => AWAITING.includes(line.status));

export function paymentProgress(order: Order): PaymentProgress {
  if (order.status === 'CLOSED') return 'paid';
  return order.status === 'BILLED' ? 'billed' : 'unpaid';
}

/** Open and waiting-for-pickup lists overlap; each order shows once, oldest first. */
export function mergeOrders(...lists: Order[][]): Order[] {
  const byId = new Map(lists.flat().map((order) => [order.id, order]));
  return [...byId.values()].sort((a, b) => a.openedAt.localeCompare(b.openedAt));
}

export const liveLines = (order: Order) =>
  order.items.filter((line) => line.status !== 'CANCELLED');

export const itemCount = (order: Order) =>
  liveLines(order).reduce((sum, line) => sum + line.quantity, 0);

/** Placed on the café's own web page, by someone who is not here. */
export const isOnlineOrder = (order: Order) => order.source === 'WEBSITE';

/** From the self-order screen: the guest is on the way to the counter to pay. */
export const isKioskOrder = (order: Order) => order.source === 'KIOSK';

/** Nobody has accepted it yet, so there is nothing to cook, pay or hand over. */
export const needsAnswer = (order: Order) => order.status === 'PENDING_APPROVAL';
