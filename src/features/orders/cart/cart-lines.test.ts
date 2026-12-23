import { describe, expect, it } from 'vitest';
import {
  addLine,
  cartCount,
  cartTotal,
  type CartLine,
  lineTotal,
  setCourse,
  setNote,
  setQuantity,
  toLineInput,
} from './cart-lines';

const latte = (over: Partial<CartLine> = {}): CartLine => ({
  clientId: 'a',
  menuItemId: 'latte',
  variantId: 'large',
  name: 'Cafe Latte (Large)',
  unitPrice: 29000,
  addons: [{ addonId: 'shot', name: 'Extra shot', price: 5000, quantity: 1 }],
  quantity: 1,
  ...over,
});

describe('cart lines', () => {
  it('prices the item and its add-ons per unit', () => {
    expect(lineTotal(latte({ quantity: 2 }))).toBe(68000);
    expect(cartTotal([latte(), latte({ addons: [] })])).toBe(63000);
    expect(cartCount([latte({ quantity: 2 }), latte()])).toBe(3);
  });

  it('merges a repeat pick and keeps different ones apart', () => {
    const merged = addLine([latte()], latte({ clientId: 'b', quantity: 2 }));
    expect(merged).toHaveLength(1);
    expect(merged[0]?.quantity).toBe(3);
    expect(addLine([latte()], latte({ clientId: 'b', note: 'Hot' }))).toHaveLength(2);
    expect(addLine([latte()], latte({ clientId: 'b', addons: [] }))).toHaveLength(2);
  });

  it('removes a line at zero and clears a blank note', () => {
    expect(setQuantity([latte()], 'a', 0)).toEqual([]);
    expect(setQuantity([latte()], 'a', 4)[0]?.quantity).toBe(4);
    expect(setNote([latte({ note: 'Hot' })], 'a', '  ')[0]?.note).toBeUndefined();
  });

  it('holds a later course back from the kitchen', () => {
    const [held] = setCourse([latte()], 'a', 2);
    expect(toLineInput(held!)).toMatchObject({ course: 2, hold: true });
    expect(addLine([held!], latte({ clientId: 'b' }))).toHaveLength(2);
  });

  it('sends only what the API prices from', () => {
    expect(toLineInput(latte())).toEqual({
      clientId: 'a',
      menuItemId: 'latte',
      variantId: 'large',
      quantity: 1,
      note: undefined,
      course: 1,
      hold: false,
      addons: [{ addonId: 'shot', quantity: 1 }],
    });
  });
});
