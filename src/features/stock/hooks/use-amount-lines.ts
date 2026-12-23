import { useState } from 'react';
import { parseQuantity } from '@/lib/format/quantity';
import type { ShelfItem } from '../types';

export interface AmountLine {
  item: ShelfItem;
  amount: string;
}

/** Items picked off the list, each with an amount being typed. */
export function useAmountLines() {
  const [lines, setLines] = useState<AmountLine[]>([]);
  const quantities = lines.map(({ item, amount }) => ({
    stockItemId: item.id,
    quantity: parseQuantity(amount) ?? 0,
  }));
  return {
    lines,
    quantities,
    isValid: lines.length > 0 && quantities.every(({ quantity }) => quantity > 0),
    add: (item: ShelfItem) => setLines((now) => [...now, { item, amount: '' }]),
    setAmount: (id: string, amount: string) =>
      setLines((now) => now.map((line) => (line.item.id === id ? { ...line, amount } : line))),
    remove: (id: string) => setLines((now) => now.filter((line) => line.item.id !== id)),
    clear: () => setLines([]),
  };
}

export type AmountLines = ReturnType<typeof useAmountLines>;
