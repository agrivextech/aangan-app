import { describe, expect, it } from 'vitest';
import type { Order, OrderLine } from '@/features/orders';
import type { TableCall } from '../types';
import { guestRequests, tableFlags } from './requests';

const line = (isFromGuest: boolean, status: OrderLine['status'] = 'PENDING') =>
  ({ isFromGuest, status, quantity: 2 }) as OrderLine;
const order = (id: string, status: Order['status'], items: OrderLine[]) =>
  ({ id, status, items, tableIds: [`t-${id}`], openedAt: OPENED[id] }) as Order;
const call = (id: string, kind: TableCall['kind'], createdAt: string) =>
  ({ id, kind, tableId: 't-b', createdAt }) as TableCall;

const OPENED: Record<string, string> = {
  a: '2026-12-18T10:05:00Z',
  b: '2026-12-18T10:00:00Z',
  c: '2026-12-18T09:00:00Z',
};

const orders = [
  order('a', 'PENDING_APPROVAL', [line(true)]),
  order('b', 'OPEN', [line(true), line(true, 'SENT'), line(false)]),
  order('c', 'OPEN', [line(false)]),
];

describe('guestRequests', () => {
  it('lists QR orders, unsent guest dishes and calls, oldest first', () => {
    const requests = guestRequests({
      orders,
      calls: [call('w', 'WAITER', '2026-12-18T10:02:00Z')],
    });
    expect(requests.map((r) => [r.kind, r.key])).toEqual([
      ['added', 'b'],
      ['WAITER', 'w'],
      ['approve', 'a'],
    ]);
    expect(requests[0]).toMatchObject({ count: 2 });
  });

  it('tells web orders and bookings apart from the tables', () => {
    const web = {
      ...order('a', 'PENDING_APPROVAL', [line(true)]),
      source: 'WEBSITE',
      tableIds: [],
    };
    const booking = { id: 'r', createdAt: '2026-12-18T08:00:00Z' };
    const requests = guestRequests({
      orders: [web as unknown as Order],
      calls: [],
      bookings: [booking as never],
    });
    expect(requests.map((r) => r.kind)).toEqual(['booking', 'online']);
  });

  it('knows an order from the kiosk', () => {
    const kiosk = {
      ...order('a', 'PENDING_APPROVAL', [line(true)]),
      source: 'KIOSK',
      tableIds: [],
    };
    expect(guestRequests({ orders: [kiosk as unknown as Order], calls: [] })[0]?.kind).toBe(
      'kiosk',
    );
  });
});

describe('tableFlags', () => {
  it('flags a table by its most urgent request', () => {
    const requests = guestRequests({
      orders,
      calls: [call('x', 'BILL', '2026-12-18T10:03:00Z')],
    });
    expect(tableFlags(requests, 't-b')).toEqual(['BILL', 'added']);
    expect(tableFlags(requests, 't-c')).toEqual([]);
  });
});
