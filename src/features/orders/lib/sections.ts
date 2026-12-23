import type { Order } from '../types';

export interface OrderSection<K extends string> {
  key: K;
  orders: Order[];
}

/** Groups orders under keys in the given order, leaving out empty groups. */
export function sectionsBy<K extends string>(
  orders: Order[],
  keys: K[],
  keyOf: (order: Order) => K,
): OrderSection<K>[] {
  return keys
    .map((key) => ({ key, orders: orders.filter((order) => keyOf(order) === key) }))
    .filter((section) => section.orders.length > 0);
}
