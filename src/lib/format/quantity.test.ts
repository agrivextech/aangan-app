import { describe, expect, it } from 'vitest';
import { formatQuantity, parseQuantity, toQuantityInput, valueOf } from './quantity';

describe('stock quantities', () => {
  it('reads typed amounts as thousandths', () => {
    expect(parseQuantity('2')).toBe(2000);
    expect(parseQuantity('1.25')).toBe(1250);
    expect(parseQuantity('1,000')).toBe(1_000_000);
    expect(parseQuantity('0.0005')).toBeNull();
    expect(parseQuantity('two')).toBeNull();
    expect(parseQuantity('-1')).toBeNull();
  });

  it('writes them back for editing and display', () => {
    expect(toQuantityInput(1500)).toBe('1.5');
    expect(formatQuantity(2_500_000, 'g')).toBe('2,500 g');
    expect(formatQuantity(-250, 'kg')).toBe('−0.25 kg');
  });

  it('values stock at a cost per base unit', () => {
    expect(valueOf(2500, 12000)).toBe(30000);
    expect(valueOf(1, 3)).toBe(0);
  });
});
