import { describe, expect, it } from 'vitest';
import type { PosItem } from '@/features/menu';
import { buildLine } from './build-line';

const latte = {
  id: 'latte',
  name: 'Cafe Latte',
  nameNe: 'क्याफे लाटे',
  price: 24000,
  variants: [{ id: 'l', name: 'Large', price: 29000 }],
} as PosItem;

describe('buildLine', () => {
  it('takes the variant price and names the variant', () => {
    const line = buildLine({
      item: latte,
      variant: latte.variants[0],
      addons: [{ id: 'shot', name: 'Extra shot', price: 5000, isActive: true }],
      quantity: 2,
      note: '  ',
    });
    expect(line).toMatchObject({
      menuItemId: 'latte',
      variantId: 'l',
      name: 'Cafe Latte (Large)',
      nameNe: 'क्याफे लाटे (Large)',
      unitPrice: 29000,
      addons: [{ addonId: 'shot', name: 'Extra shot', price: 5000, quantity: 1 }],
      quantity: 2,
      note: undefined,
    });
  });

  it('uses the item price without a variant', () => {
    const line = buildLine({ item: { ...latte, variants: [] }, addons: [], quantity: 1 });
    expect(line).toMatchObject({ name: 'Cafe Latte', unitPrice: 24000, variantId: undefined });
  });
});
