import type { Order, OrderType } from '@/features/orders';

export type OrderView = 'open' | 'done';

export interface OrderFilters {
  type: OrderType | null;
  search: string;
}

/** A number matches from its start ("1" finds 1, 12, 105); anything else searches the place. */
export function filterOrders(
  orders: Order[],
  { type, search }: OrderFilters,
  placeOf: (order: Order) => string,
): Order[] {
  const term = search.trim().toLowerCase();
  return orders.filter((order) => {
    if (type && order.type !== type) return false;
    if (!term) return true;
    if (String(order.number).startsWith(term)) return true;
    return placeOf(order).toLowerCase().includes(term);
  });
}

export function countByType(orders: Order[]): Record<OrderType, number> {
  const counts: Record<OrderType, number> = { DINE_IN: 0, TAKEAWAY: 0, DELIVERY: 0 };
  for (const order of orders) counts[order.type] += 1;
  return counts;
}
