import { describe, expect, it } from 'vitest';
import { dealInto, rowsOf } from './columns';

describe('columns', () => {
  it('deals left to right', () => {
    expect(dealInto([1, 2, 3, 4, 5], 2)).toEqual([
      [1, 3, 5],
      [2, 4],
    ]);
  });

  it('cuts rows and keeps a short last one', () => {
    expect(rowsOf([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(rowsOf([], 3)).toEqual([]);
  });
});
