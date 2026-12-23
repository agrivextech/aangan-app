import { describe, expect, it } from 'vitest';
import type { Order, OrderLine } from '@/features/orders';
import type { Bill } from '../types';
import { billableLines, countLeft, splitFrom } from './split';

const line = (id: string, quantity: number, status: OrderLine['status'] = 'SERVED') =>
  ({ id, quantity, status }) as OrderLine;
const order = { items: [line('a', 3), line('b', 1), line('c', 2, 'CANCELLED')] } as Order;
const bill = (orderItemId: string, quantity: number) =>
  ({ items: [{ orderItemId, quantity }] }) as Bill;

describe('billableLines', () => {
  it('takes off what earlier bills took and skips cancelled lines', () => {
    const left = billableLines(order, [bill('a', 2), bill('b', 1)]);
    expect(left.map((b) => [b.line.id, b.left])).toEqual([['a', 1]]);
    expect(countLeft(left)).toBe(1);
  });
});

describe('splitFrom', () => {
  const billable = billableLines(order, []);

  it('sends only what was picked, capped at what is left', () => {
    expect(splitFrom(new Map([['a', 5]]), billable)).toEqual([{ orderItemId: 'a', quantity: 3 }]);
  });

  it('treats nothing or everything picked as no split', () => {
    expect(splitFrom(new Map(), billable)).toBeUndefined();
    expect(
      splitFrom(
        new Map([
          ['a', 3],
          ['b', 1],
        ]),
        billable,
      ),
    ).toBeUndefined();
  });
});
