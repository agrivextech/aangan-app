import { describe, expect, it } from 'vitest';
import { fitWithin } from './fit-within';

describe('phone photos', () => {
  it('shrink to the longest side and keep the shape', () => {
    expect(fitWithin(3000, 4000)).toEqual({ width: 1500, height: 2000 });
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });
});
