import { type Order, type OrderSection, sectionsBy } from '@/features/orders';

export type DeliveryStage = 'failed' | 'toSend' | 'onTheWay' | 'toSettle';

/** A failed run needs a decision now, so it leads; settling the money comes last. */
export const STAGE_ORDER: DeliveryStage[] = ['failed', 'toSend', 'onTheWay', 'toSettle'];

export function deliveryStage(order: Order): DeliveryStage {
  switch (order.deliveryStatus) {
    case 'FAILED':
      return 'failed';
    case 'PICKED_UP':
      return 'onTheWay';
    case 'DELIVERED':
      return 'toSettle';
    default:
      return 'toSend';
  }
}

export const deliverySections = (orders: Order[]): OrderSection<DeliveryStage>[] =>
  sectionsBy(orders, STAGE_ORDER, deliveryStage);
