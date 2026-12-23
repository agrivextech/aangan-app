import { kv } from '@/lib/storage/kv';
import type { Order } from '../types';

const PREFIX = 'local-order:';

/**
 * Orders as this till knows them while offline: ones it opened, and ones it
 * added to. Checkout reads them when the server can't be reached; once it can,
 * the server's copy wins.
 */
export const localOrders = {
  get: (ref: string) => kv.get<Order>(`${PREFIX}${ref}`),
  save: (order: Order) => kv.set(`${PREFIX}${order.id}`, order),
};
