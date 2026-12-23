import { describe, expect, it } from 'vitest';
import { isIsoDay, isOutside, monthGrid, shiftMonth } from './calendar-math';

describe('calendar maths', () => {
  it('lays a month out in six weeks from Sunday', () => {
    const grid = monthGrid({ year: 2026, month: 12 });
    expect(grid).toHaveLength(42);
    expect(grid[0]).toBe('2026-11-29');
    expect(grid[2]).toBe('2026-12-01');
    expect(grid[41]).toBe('2027-01-09');
  });

  it('moves across years', () => {
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
  });

  it('checks real days and limits', () => {
    expect(isIsoDay('2026-02-30')).toBe(false);
    expect(isIsoDay('2026-02-28')).toBe(true);
    expect(isOutside('2026-12-20', undefined, '2026-12-19')).toBe(true);
    expect(isOutside('2026-12-19', '2026-12-19', '2026-12-19')).toBe(false);
  });
});
