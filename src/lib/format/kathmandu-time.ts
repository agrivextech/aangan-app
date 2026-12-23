/** Nepal keeps UTC+5:45 all year, with no daylight saving. */
const OFFSET_MINUTES = 5 * 60 + 45;
const MS_PER_MINUTE = 60_000;
const MS_PER_DAY = 24 * 60 * MS_PER_MINUTE;

export interface KathmanduDateTime {
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm, 24-hour */
  time: string;
}

/** A moment as Kathmandu wall-clock date and time. */
export function toKathmandu(instant: Date | string): KathmanduDateTime {
  const shifted = new Date(new Date(instant).getTime() + OFFSET_MINUTES * MS_PER_MINUTE);
  const iso = shifted.toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}

/** Kathmandu wall-clock date and time as an ISO instant for the API. */
export function fromKathmandu({ date, time }: KathmanduDateTime): string {
  const utc = Date.parse(`${date}T${time}:00.000Z`);
  return new Date(utc - OFFSET_MINUTES * MS_PER_MINUTE).toISOString();
}

export function kathmanduToday(now = new Date()): string {
  return toKathmandu(now).date;
}

/** The calendar day before or after, as YYYY-MM-DD. */
export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00.000Z`) + days * MS_PER_DAY)
    .toISOString()
    .slice(0, 10);
}
