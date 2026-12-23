import { describe, expect, it } from 'vitest';
import { compactRupees, labelStep, niceCeiling, ticksFor } from './scale';

describe('niceCeiling', () => {
  it('rounds up to a readable top', () => {
    expect(niceCeiling(0)).toBe(1);
    expect(niceCeiling(7)).toBe(10);
    expect(niceCeiling(180)).toBe(200);
    expect(niceCeiling(2100)).toBe(2500);
    expect(niceCeiling(4200)).toBe(5000);
    expect(niceCeiling(5000)).toBe(5000);
  });
});

describe('ticksFor', () => {
  it('spaces gridlines evenly from zero', () => {
    expect(ticksFor(180)).toEqual([0, 50, 100, 150, 200]);
  });
});

describe('labelStep', () => {
  it('thins labels to fit', () => {
    expect(labelStep(7, 8)).toBe(1);
    expect(labelStep(31, 8)).toBe(4);
  });
});

describe('compactRupees', () => {
  it('uses thousands, lakhs and crores', () => {
    expect(compactRupees(85_000)).toBe('850');
    expect(compactRupees(1_250_000)).toBe('12.5K');
    expect(compactRupees(12_000_000)).toBe('1.2L');
    expect(compactRupees(3_000_000_000)).toBe('3Cr');
  });
});
