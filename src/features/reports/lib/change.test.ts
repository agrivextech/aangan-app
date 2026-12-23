import { describe, expect, it } from 'vitest';
import { percentChange } from './change';

describe('percentChange', () => {
  it('rounds the change and skips an empty base', () => {
    expect(percentChange(120, 100)).toBe(20);
    expect(percentChange(50, 200)).toBe(-75);
    expect(percentChange(50, 0)).toBeNull();
  });
});
