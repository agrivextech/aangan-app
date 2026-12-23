import { create } from 'zustand';
import { addLine, type CartLine, setCourse, setNote, setQuantity } from './cart-lines';

/** Unsent picks per draft: an order id, or `table:<id>` before the order exists. */
interface CartState {
  drafts: Record<string, CartLine[]>;
  add: (draft: string, line: CartLine) => void;
  setQuantity: (draft: string, clientId: string, quantity: number) => void;
  setNote: (draft: string, clientId: string, note: string) => void;
  setCourse: (draft: string, clientId: string, course: number) => void;
  clear: (draft: string) => void;
}

const EMPTY: CartLine[] = [];

export const useCartStore = create<CartState>()((set) => {
  const update = (draft: string, change: (lines: CartLine[]) => CartLine[]) =>
    set((state) => ({
      drafts: { ...state.drafts, [draft]: change(state.drafts[draft] ?? EMPTY) },
    }));
  return {
    drafts: {},
    add: (draft, line) => update(draft, (lines) => addLine(lines, line)),
    setQuantity: (draft, id, quantity) =>
      update(draft, (lines) => setQuantity(lines, id, quantity)),
    setNote: (draft, id, note) => update(draft, (lines) => setNote(lines, id, note)),
    setCourse: (draft, id, course) => update(draft, (lines) => setCourse(lines, id, course)),
    clear: (draft) =>
      set((state) => ({
        drafts: Object.fromEntries(Object.entries(state.drafts).filter(([key]) => key !== draft)),
      })),
  };
});

export function useCartLines(draft: string): CartLine[] {
  return useCartStore((state) => state.drafts[draft] ?? EMPTY);
}

export const tableDraft = (tableId: string) => `table:${tableId}`;
