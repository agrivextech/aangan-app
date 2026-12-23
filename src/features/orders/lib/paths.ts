import type { OrderType } from '../types';

export const ORDERS_PATH = '/orders';
export const orderPath = (id: string) => `${ORDERS_PATH}/${id}`;
export const newTableOrderPath = (tableId: string) => `${ORDERS_PATH}/new?table=${tableId}`;
/** A fixed page with the order in the query, so it opens offline for any order. */
export const billPath = (orderId: string) => `/checkout?order=${encodeURIComponent(orderId)}`;

/** Where an order's screens go back to: the floor, or the counter's own list. */
export const HOME_PATHS: Record<OrderType, string> = {
  DINE_IN: '/tables',
  TAKEAWAY: '/takeaway',
  DELIVERY: '/delivery',
};
export const NEW_TAKEAWAY_PATH = '/takeaway/new';
export const NEW_DELIVERY_PATH = '/delivery/new';
