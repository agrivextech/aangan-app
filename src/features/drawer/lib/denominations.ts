/** Nepali notes and coins a till holds, largest first, in rupees. */
export const DENOMINATIONS = [1000, 500, 100, 50, 20, 10, 5, 2, 1] as const;

export type Denomination = (typeof DENOMINATIONS)[number];

/** How many of each note were counted; missing or blank means none. */
export type NoteCounts = Partial<Record<Denomination, string>>;

const PAISA_PER_RUPEE = 100;

/** A count box holds whole pieces only; anything else counts as none. */
export function piecesOf(text: string | undefined): number {
  const value = Number(text?.trim() || 0);
  return Number.isInteger(value) && value > 0 ? value : 0;
}

/** The drawer total, in paisa, from the pieces of each note. */
export function totalOf(counts: NoteCounts): number {
  return DENOMINATIONS.reduce(
    (sum, note) => sum + piecesOf(counts[note]) * note * PAISA_PER_RUPEE,
    0,
  );
}
