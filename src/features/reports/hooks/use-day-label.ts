import { useFormatter } from 'use-intl';

type DayStyle = 'weekday' | 'axis' | 'short' | 'long';

const STYLES = {
  weekday: { weekday: 'long' },
  axis: { day: 'numeric' },
  short: { day: 'numeric', month: 'short' },
  long: { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' },
} as const;

/** Formats a business date (YYYY-MM-DD) without the browser's time zone moving it a day. */
export function useDayLabel(): (date: string, style: DayStyle) => string {
  const format = useFormatter();
  return (date, style) =>
    format.dateTime(new Date(`${date}T00:00:00.000Z`), { ...STYLES[style], timeZone: 'UTC' });
}
