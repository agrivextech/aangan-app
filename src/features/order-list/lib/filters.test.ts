import { describe, expect, it } from 'vitest';
import type { Order } from '@/features/orders';
import { countByType, filterOrders } from './filters';

const order = (number: number, type: Order['type'], place: string) =>
  ({ id: String(number), number, type, place }) as unknown as Order & { place: string };
const orders = [
  order(1, 'DINE_IN', 'T4'),
  order(12, 'TAKEAWAY', ''),
  order(3, 'DELIVERY', 'Baneshwor'),
];
const placeOf = (o: Order) => (o as Order & { place: string }).place;
const ids = (list: Order[]) => list.map((o) => o.number);

describe('filterOrders', () => {
  it('filters by type', () => {
    expect(ids(filterOrders(orders, { type: 'DELIVERY', search: '' }, placeOf))).toEqual([3]);
  });

  it('matches numbers from the start and places anywhere', () => {
    expect(ids(filterOrders(orders, { type: null, search: '1' }, placeOf))).toEqual([1, 12]);
    expect(ids(filterOrders(orders, { type: null, search: 'nesh' }, placeOf))).toEqual([3]);
    expect(ids(filterOrders(orders, { type: null, search: ' t4 ' }, placeOf))).toEqual([1]);
  });
});

describe('countByType', () => {
  it('counts each type', () => {
    expect(countByType(orders)).toEqual({ DINE_IN: 1, TAKEAWAY: 1, DELIVERY: 1 });
  });
});
