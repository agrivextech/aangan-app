import type { Shelf } from '../types';

/** A branch with one store has nobody of its own to ask. */
export const canAsk = ({ stores, centralKitchens }: Shelf) =>
  stores.length > 1 || centralKitchens.length > 0;

/** Its own store first; a branch with only one asks the central kitchen. */
export const firstToAsk = ({ stores, centralKitchens }: Shelf) =>
  stores.length > 1 ? '' : (centralKitchens[0]?.id ?? '');

/** The default store is the one that sends, so the asking starts from another. */
export const askingStore = ({ stores }: Shelf) =>
  (stores.find((store) => !store.isDefault) ?? stores[0])?.id ?? '';
