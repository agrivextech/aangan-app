/** Calendar days as YYYY-MM-DD strings, so they sort and compare as text. */

export interface MonthView {
  year: number;
  /** 1 to 12. */
  month: number;
}

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 86_400_000;
export const GRID_DAYS = 42;

const pad = (value: number) => String(value).padStart(2, '0');
const utc = (iso: string) => Date.parse(`${iso}T00:00:00.000Z`);
const fromUtc = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function isIsoDay(value: string): boolean {
  const match = ISO_DAY.exec(value);
  return !!match && fromUtc(utc(value)) === value;
}

export function monthOf(iso: string): MonthView {
  return { year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) };
}

export function firstOfMonth({ year, month }: MonthView): string {
  return `${year}-${pad(month)}-01`;
}

export function shiftMonth({ year, month }: MonthView, by: number): MonthView {
  const index = year * 12 + (month - 1) + by;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function shiftDays(iso: string, by: number): string {
  return fromUtc(utc(iso) + by * MS_PER_DAY);
}

/** Six weeks from the Sunday on or before the 1st, the way Nepali calendars start the week. */
export function monthGrid(view: MonthView): string[] {
  const first = firstOfMonth(view);
  const start = shiftDays(first, -new Date(utc(first)).getUTCDay());
  return Array.from({ length: GRID_DAYS }, (_, index) => shiftDays(start, index));
}

export function isOutside(iso: string, min?: string, max?: string): boolean {
  return (!!min && iso < min) || (!!max && iso > max);
}
