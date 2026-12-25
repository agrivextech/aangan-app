import { describe, expect, it } from 'vitest';
import type { Shelf } from '../types';
import { askingStore, canAsk, firstToAsk } from './ask-from';

const store = (id: string, isDefault = false) => ({ id, name: id, isDefault });
const shelf = (stores: Shelf['stores'], kitchens: string[] = []): Shelf => ({
  stores,
  items: [],
  centralKitchens: kitchens.map((id) => ({ id, name: id })),
});

describe('asking for stock', () => {
  it('needs a second store or a central kitchen', () => {
    expect(canAsk(shelf([store('main', true)]))).toBe(false);
    expect(canAsk(shelf([store('main', true), store('bar')]))).toBe(true);
    expect(canAsk(shelf([store('main', true)], ['thamel']))).toBe(true);
  });

  it('starts with the own store, or the central kitchen when there is only one store', () => {
    expect(firstToAsk(shelf([store('main', true), store('bar')], ['thamel']))).toBe('');
    expect(firstToAsk(shelf([store('main', true)], ['thamel']))).toBe('thamel');
  });

  it('asks for a store that is not the sending one', () => {
    expect(askingStore(shelf([store('main', true), store('bar')]))).toBe('bar');
    expect(askingStore(shelf([store('main', true)]))).toBe('main');
  });
});
