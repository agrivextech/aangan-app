import { describe, expect, it } from 'vitest';
import type { PosItem } from '../types';
import { findByScaleLabel, parseKilos, priceOfWeight, toKilos } from './weight';

const barfi = { id: 'b', code: '42', isByWeight: true } as PosItem;

describe('selling by weight', () => {
  it('reads typed kilograms', () => {
    expect(parseKilos('0.25')).toBe(250);
    expect(parseKilos('.5')).toBe(500);
    expect(parseKilos('1.')).toBe(1000);
    for (const bad of ['', '0', 'abc', '-1', '0.2505', '101']) expect(parseKilos(bad)).toBeNull();
  });

  it('prices and writes a weight like the API', () => {
    expect(priceOfWeight(99_999, 335)).toBe(33_500);
    expect(toKilos(250)).toBe('0.250');
  });

  it('reads a scale label, and only a sound one', () => {
    expect(findByScaleLabel([barfi], '2000042002503')).toEqual({ item: barfi, grams: 250 });
    expect(findByScaleLabel([barfi], '2000042002501')).toBeUndefined();
    expect(findByScaleLabel([{ ...barfi, isByWeight: false }], '2000042002503')).toBeUndefined();
  });
});
