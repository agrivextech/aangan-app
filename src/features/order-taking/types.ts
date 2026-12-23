import type { MenuChannel } from '@/features/menu';
import type { DeliveryDetails, Order, OrderType } from '@/features/orders';

/** The order being worked on: an existing one, a table that has none yet, or a new counter order. */
export type OrderTarget =
  | { orderId: string }
  | { tableId: string }
  | { type: 'TAKEAWAY' }
  | { type: 'DELIVERY'; details: DeliveryDetails };

export function targetType(target: OrderTarget, order?: Order): OrderType {
  if (order) return order.type;
  if ('type' in target) return target.type;
  return 'DINE_IN';
}

/** Delivery apps can carry their own prices, so their orders use the partner menu. */
export function targetChannel(target: OrderTarget, order?: Order): MenuChannel {
  if (order) return order.source === 'PARTNER' ? 'PARTNER' : 'POS';
  return 'details' in target && target.details.deliveryPartnerId ? 'PARTNER' : 'POS';
}

/** Every order action opens as a sheet over the order it changes. */
export interface OrderSheetProps {
  order: Order;
  onClose: () => void;
}
