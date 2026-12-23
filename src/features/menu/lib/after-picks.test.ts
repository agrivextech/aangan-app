import { describe, expect, it } from 'vitest';
import type { PosItem, PosMenu } from '../types';
import { menuAfterPicks } from './after-picks';

const item = (id: string, left: number | null) => ({ id, left, isSoldOut: false }) as PosItem;
const after = (items: PosItem[], picks: [string, number][]) =>
  menuAfterPicks({ items } as PosMenu, new Map(picks)).items;

describe('menuAfterPicks', () => {
  it('counts picks off and stops at the last one', () => {
    const [momo, thali] = after(
      [item('momo', 5), item('thali', 2)],
      [
        ['momo', 2],
        ['thali', 2],
      ],
    );
    expect(momo).toMatchObject({ left: 3, isSoldOut: false });
    expect(thali).toMatchObject({ left: 0, isSoldOut: true });
  });

  it('leaves dishes without a limit alone', () => {
    const tea = item('tea', null);
    expect(after([tea], [['tea', 40]])[0]).toBe(tea);
  });
});
