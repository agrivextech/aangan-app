import { addDays, kathmanduToday } from '@/lib/format/kathmandu-time';

export interface ReportRange {
  from: string;
  to: string;
}

export const RANGE_PRESETS = [
  'today',
  'yesterday',
  'week',
  'days30',
  'month',
  'lastMonth',
] as const;
export type RangePreset = (typeof RANGE_PRESETS)[number];

const monthStart = (date: string) => `${date.slice(0, 8)}01`;

/** The business days a preset covers, counted back from today in Kathmandu. */
export function presetRange(preset: RangePreset, today = kathmanduToday()): ReportRange {
  switch (preset) {
    case 'today':
      return { from: today, to: today };
    case 'yesterday':
      return { from: addDays(today, -1), to: addDays(today, -1) };
    case 'week':
      return { from: addDays(today, -6), to: today };
    case 'days30':
      return { from: addDays(today, -29), to: today };
    case 'month':
      return { from: monthStart(today), to: today };
    case 'lastMonth': {
      const end = addDays(monthStart(today), -1);
      return { from: monthStart(end), to: end };
    }
  }
}

/** Which preset a range matches, if any, so the picker can show it by name. */
export function presetOf(range: ReportRange, today = kathmanduToday()): RangePreset | null {
  return (
    RANGE_PRESETS.find((preset) => {
      const candidate = presetRange(preset, today);
      return candidate.from === range.from && candidate.to === range.to;
    }) ?? null
  );
}

/** Every date from one day to another, both included. */
export function datesBetween({ from, to }: ReportRange): string[] {
  const dates: string[] = [];
  for (let date = from; date <= to; date = addDays(date, 1)) dates.push(date);
  return dates;
}

/** The same number of days straight before, for "against last period" figures. */
export function previousRange(range: ReportRange): ReportRange {
  const length = datesBetween(range).length;
  return { from: addDays(range.from, -length), to: addDays(range.from, -1) };
}
