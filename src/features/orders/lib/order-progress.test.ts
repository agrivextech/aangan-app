import { describe, expect, it } from 'vitest';
import type { Order, OrderLine } from '../types';
import {
  canHandOver,
  itemCount,
  kitchenProgress,
  mergeOrders,
  paymentProgress,
} from './order-progress';

const line = (status: OrderLine['status']) => ({ status }) as OrderLine;
const order = (over: Partial<Order>) =>
  ({ id: 'o', status: 'OPEN', openedAt: '2026-12-18T08:00:00Z', items: [], ...over }) as Order;

describe('order progress', () => {
  it('is ready only when every sent item is', () => {
    expect(kitchenProgress(order({ items: [line('READY'), line('PREPARING')] }))).toBe('cooking');
    expect(kitchenProgress(order({ items: [line('READY'), line('CANCELLED')] }))).toBe('ready');
    expect(kitchenProgress(order({ items: [line('SERVED')] }))).toBe('handedOver');
    expect(kitchenProgress(order({ items: [line('PENDING')] }))).toBe('notSent');
  });

  it('can hand over while anything sent is still with the kitchen', () => {
    expect(canHandOver(order({ items: [line('SENT')] }))).toBe(true);
    expect(canHandOver(order({ items: [line('SERVED'), line('PENDING')] }))).toBe(false);
  });

  it('reads payment from the order status', () => {
    expect(paymentProgress(order({ status: 'CLOSED' }))).toBe('paid');
    expect(paymentProgress(order({ status: 'BILLED' }))).toBe('billed');
    expect(paymentProgress(order({}))).toBe('unpaid');
  });

  it('merges lists without repeats, oldest first', () => {
    const late = order({ id: 'b', openedAt: '2026-12-18T09:00:00Z' });
    const early = order({ id: 'a' });
    expect(mergeOrders([late, early], [early]).map((o) => o.id)).toEqual(['a', 'b']);
  });
});

describe('itemCount', () => {
  it('counts quantities and skips cancelled lines', () => {
    const items = [
      { status: 'SENT', quantity: 2 },
      { status: 'CANCELLED', quantity: 5 },
      { status: 'READY', quantity: 1 },
    ] as OrderLine[];
    expect(itemCount(order({ items }))).toBe(3);
  });
});
