import { describe, expect, it } from 'vitest';
import type { Kot, KotLine } from '../types';
import { dishTotals } from './dish-totals';

const line = (name: string, quantity: number, status: KotLine['status'] = 'SENT') =>
  ({ name, quantity, status }) as KotLine;
const kot = (...items: KotLine[]) => ({ items }) as Kot;

describe('dishTotals', () => {
  it('adds a dish up across tickets, biggest first', () => {
    const totals = dishTotals([
      kot(line('Chowmein', 1), line('Veg Momo', 2)),
      kot(line('Veg Momo', 3, 'PREPARING'), line('Thukpa', 1)),
    ]);
    expect(totals.map((d) => [d.name, d.quantity])).toEqual([
      ['Veg Momo', 5],
      ['Chowmein', 1],
      ['Thukpa', 1],
    ]);
  });

  it('leaves out what is cooked, served or cancelled', () => {
    const lines = (['READY', 'SERVED', 'CANCELLED'] as const).map((s) => line('Momo', 1, s));
    expect(dishTotals([kot(...lines)])).toEqual([]);
  });
});
