import type { components } from '@/lib/api/schema';

export interface CartAddon {
  addonId: string;
  name: string;
  price: number;
  quantity: number;
}

/** A dish inside a combo; the quantity is for one combo. */
export interface CartPart {
  name: string;
  nameNe?: string | null;
  quantity: number;
}

/** A line the till has picked but not yet sent. Prices are for display; the API re-prices. */
export interface CartLine {
  clientId: string;
  menuItemId: string;
  variantId?: string;
  name: string;
  nameNe?: string | null;
  unitPrice: number;
  addons: CartAddon[];
  /** Only on combos. */
  parts?: CartPart[];
  quantity: number;
  /** Weight of one, for a dish sold by weight; the price and name have it already. */
  grams?: number;
  note?: string;
  /** Missing means the first course, which cooks at once. Later ones are held. */
  course?: number;
}

type LineInput = components['schemas']['OrderLineInputDto'];

export const FIRST_COURSE = 1;

export const courseOf = (line: CartLine) => line.course ?? FIRST_COURSE;

/** Kept back from the kitchen until staff send its course. */
export const isHeld = (line: CartLine) => courseOf(line) > FIRST_COURSE;

interface Priced {
  unitPrice: number;
  quantity: number;
  addons: { price: number; quantity: number }[];
}

export const lineTotal = (line: Priced) =>
  (line.unitPrice + line.addons.reduce((sum, addon) => sum + addon.price * addon.quantity, 0)) *
  line.quantity;

export const cartTotal = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + lineTotal(line), 0);

export const cartCount = (lines: CartLine[]) => lines.reduce((sum, line) => sum + line.quantity, 0);

/** Two picks of the same thing, made the same way, become one line with a bigger quantity. */
function sameAs(a: CartLine, b: CartLine): boolean {
  const addons = (line: CartLine) =>
    line.addons
      .map((addon) => `${addon.addonId}x${addon.quantity}`)
      .sort()
      .join();
  return (
    a.menuItemId === b.menuItemId &&
    a.variantId === b.variantId &&
    a.grams === b.grams &&
    (a.note ?? '') === (b.note ?? '') &&
    courseOf(a) === courseOf(b) &&
    addons(a) === addons(b)
  );
}

export function addLine(lines: CartLine[], line: CartLine): CartLine[] {
  const match = lines.find((existing) => sameAs(existing, line));
  if (!match) return [...lines, line];
  return lines.map((existing) =>
    existing === match ? { ...existing, quantity: existing.quantity + line.quantity } : existing,
  );
}

/** A quantity of zero takes the line off. */
export function setQuantity(lines: CartLine[], clientId: string, quantity: number): CartLine[] {
  if (quantity <= 0) return lines.filter((line) => line.clientId !== clientId);
  return lines.map((line) => (line.clientId === clientId ? { ...line, quantity } : line));
}

export function setNote(lines: CartLine[], clientId: string, note: string): CartLine[] {
  const trimmed = note.trim() || undefined;
  return lines.map((line) => (line.clientId === clientId ? { ...line, note: trimmed } : line));
}

export function setCourse(lines: CartLine[], clientId: string, course: number): CartLine[] {
  return lines.map((line) => (line.clientId === clientId ? { ...line, course } : line));
}

/** The dishes a combo line puts in front of the guest, counted for the whole line. */
export const partsOf = ({ parts = [], quantity }: Pick<CartLine, 'parts' | 'quantity'>) =>
  parts.map((part) => ({ ...part, quantity: part.quantity * quantity }));

export function toLineInput(line: CartLine): LineInput {
  return {
    clientId: line.clientId,
    menuItemId: line.menuItemId,
    variantId: line.variantId,
    quantity: line.quantity,
    grams: line.grams,
    note: line.note,
    course: courseOf(line),
    hold: isHeld(line),
    addons: line.addons.map(({ addonId, quantity }) => ({ addonId, quantity })),
  };
}
