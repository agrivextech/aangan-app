import { describe, expect, it } from 'vitest';
import { datesBetween, presetOf, presetRange, previousRange } from './range';

const TODAY = '2026-03-04';

describe('presetRange', () => {
  it('counts back from today', () => {
    expect(presetRange('today', TODAY)).toEqual({ from: TODAY, to: TODAY });
    expect(presetRange('yesterday', TODAY)).toEqual({ from: '2026-03-03', to: '2026-03-03' });
    expect(presetRange('week', TODAY)).toEqual({ from: '2026-02-26', to: TODAY });
    expect(presetRange('month', TODAY)).toEqual({ from: '2026-03-01', to: TODAY });
  });

  it('finds the whole of last month', () => {
    expect(presetRange('lastMonth', TODAY)).toEqual({ from: '2026-02-01', to: '2026-02-28' });
  });
});

describe('presetOf', () => {
  it('names a matching range and leaves others unnamed', () => {
    expect(presetOf({ from: '2026-02-26', to: TODAY }, TODAY)).toBe('week');
    expect(presetOf({ from: '2026-02-20', to: TODAY }, TODAY)).toBeNull();
  });
});

describe('datesBetween and previousRange', () => {
  it('lists every day and steps back by the same length', () => {
    const range = { from: '2026-02-27', to: '2026-03-01' };
    expect(datesBetween(range)).toEqual(['2026-02-27', '2026-02-28', '2026-03-01']);
    expect(previousRange(range)).toEqual({ from: '2026-02-24', to: '2026-02-26' });
  });
});
