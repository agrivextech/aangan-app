import { describe, expect, it } from 'vitest';
import type { OrderLine } from '@/features/orders';
import { ticketsOf } from './kitchen-tickets';

const line = (id: string, kotId: string | null) =>
  ({ id, kotId, parts: [] as OrderLine['parts'] }) as OrderLine;

describe('ticketsOf', () => {
  it('groups sent lines by ticket and skips unsent ones', () => {
    const tickets = ticketsOf([line('a', 'k1'), line('b', null), line('c', 'k2'), line('d', 'k1')]);
    expect(tickets.map((t) => [t.kotId, t.items.map((i) => i.id)])).toEqual([
      ['k1', ['a', 'd']],
      ['k2', ['c']],
    ]);
  });

  it('finds a combo on the tickets of its dishes', () => {
    const parts = [line('momo', 'k1'), line('lassi', 'k2')] as OrderLine['parts'];
    const tickets = ticketsOf([{ ...line('lunch', null), parts }]);
    expect(tickets.map((t) => [t.kotId, t.items.map((i) => i.id)])).toEqual([
      ['k1', ['momo']],
      ['k2', ['lassi']],
    ]);
  });
});
