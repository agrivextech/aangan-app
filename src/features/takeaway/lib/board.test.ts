import { describe, expect, it } from 'vitest';
import type { Order, OrderLine } from '@/features/orders';
import { boardSections } from './board';

const line = (status: OrderLine['status']) => ({ status }) as OrderLine;
const order = (id: string, ...statuses: OrderLine['status'][]) =>
  ({ id, items: statuses.map(line) }) as Order;

describe('boardSections', () => {
  it('puts ready food first and leaves out empty sections', () => {
    const sections = boardSections([
      order('a', 'SENT'),
      order('b', 'READY'),
      order('c', 'SERVED'),
      order('d', 'PREPARING'),
    ]);
    expect(sections.map((s) => [s.key, s.orders.map((o) => o.id)])).toEqual([
      ['ready', ['b']],
      ['cooking', ['a', 'd']],
      ['handedOver', ['c']],
    ]);
  });

  it('returns nothing for no orders', () => {
    expect(boardSections([])).toEqual([]);
  });
});
