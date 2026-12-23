/** Stock quantities travel as integer thousandths of the item's base unit: 1500 = 1.5 kg. */
const PER_UNIT = 1000;
const QUANTITY_PATTERN = /^\d{1,9}(\.\d{1,3})?$/;

const grouped = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 3 });

/** What a person typed ("2", "1.25", "1,000") as thousandths, or null if it isn't a quantity. */
export function parseQuantity(input: string): number | null {
  const cleaned = input.replace(/,/g, '').trim();
  if (!QUANTITY_PATTERN.test(cleaned)) return null;
  const [whole = '0', fraction = ''] = cleaned.split('.');
  return Number(whole) * PER_UNIT + Number(fraction.padEnd(3, '0'));
}

/** Thousandths back into an editable string without grouping: 1500 -> "1.5". */
export function toQuantityInput(thousandths: number): string {
  return String(thousandths / PER_UNIT);
}

/** For display, with lakh grouping and the unit: 2500000 g -> "2,500 g". */
export function formatQuantity(thousandths: number, symbol?: string): string {
  const sign = thousandths < 0 ? '−' : '';
  const digits = grouped.format(Math.abs(thousandths) / PER_UNIT);
  return symbol ? `${sign}${digits} ${symbol}` : `${sign}${digits}`;
}

/** Paisa of `thousandths` at `unitCost` paisa per base unit, rounded to the paisa. */
export const valueOf = (thousandths: number, unitCost: number) =>
  Math.round((thousandths * unitCost) / PER_UNIT);
