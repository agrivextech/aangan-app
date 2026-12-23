import { describe, expect, it } from 'vitest';
import type { Order } from '@/features/orders';
import { deliverySections, deliveryStage } from './stages';

const order = (id: string, deliveryStatus: Order['deliveryStatus']) =>
  ({ id, deliveryStatus }) as Order;

describe('deliveryStage', () => {
  it('treats assigned and waiting orders as still to send', () => {
    expect(deliveryStage(order('a', 'PENDING'))).toBe('toSend');
    expect(deliveryStage(order('b', 'ASSIGNED'))).toBe('toSend');
  });

  it('keeps delivered orders until they are settled', () => {
    expect(deliveryStage(order('c', 'DELIVERED'))).toBe('toSettle');
  });
});

describe('deliverySections', () => {
  it('leads with failed runs and keeps each group in order', () => {
    const sections = deliverySections([
      order('a', 'PICKED_UP'),
      order('b', 'FAILED'),
      order('c', 'PENDING'),
      order('d', 'PICKED_UP'),
    ]);
    expect(sections.map((s) => [s.key, s.orders.map((o) => o.id)])).toEqual([
      ['failed', ['b']],
      ['toSend', ['c']],
      ['onTheWay', ['a', 'd']],
    ]);
  });
});
