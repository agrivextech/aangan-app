import NepaliDate from 'nepali-date-converter';

export interface BsDay {
  year: number;
  /** 1 to 12, Baishakh first. */
  month: number;
  day: number;
}

const cache = new Map<string, BsDay>();

/** The converter knows BS 2000 to 2090; a birthday or a new passport can fall outside it. */
const KNOWN = { first: '1943-04-14', last: '2034-04-13' };

export const hasBs = (iso: string) => iso >= KNOWN.first && iso <= KNOWN.last;

/** The Bikram Sambat date of a day, for the second line under each AD date. */
export function bsOf(iso: string): BsDay {
  const known = cache.get(iso);
  if (known) return known;
  const [year, month, day] = iso.split('-').map(Number);
  const bs = new NepaliDate(new Date(year ?? 0, (month ?? 1) - 1, day ?? 1));
  const result = { year: bs.getYear(), month: bs.getMonth() + 1, day: bs.getDate() };
  cache.set(iso, result);
  return result;
}

const MONTHS = {
  en: [
    'Baishakh',
    'Jestha',
    'Asar',
    'Shrawan',
    'Bhadra',
    'Asoj',
    'Kartik',
    'Mangsir',
    'Poush',
    'Magh',
    'Falgun',
    'Chaitra',
  ],
  ne: ['बैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज', 'कात्तिक', 'मंसिर', 'पुस', 'माघ', 'फागुन', 'चैत'],
} as const;

export function bsMonthName(month: number, locale: string): string {
  const names = locale === 'ne' ? MONTHS.ne : MONTHS.en;
  return names[month - 1] ?? '';
}

/** Empty for a day the converter does not know. */
export function formatBs(iso: string, locale: string): string {
  if (!hasBs(iso)) return '';
  const { year, month, day } = bsOf(iso);
  return `${day} ${bsMonthName(month, locale)} ${year}`;
}

interface SpanWords {
  locale: string;
  /** Joins two month names, such as "and". */
  joiner: string;
}

/** The BS months a run of AD days touches, such as "Mangsir and Poush 2083". */
export function bsSpan(first: string, last: string, { locale, joiner }: SpanWords): string {
  if (!hasBs(first) || !hasBs(last)) return '';
  const start = bsOf(first);
  const end = bsOf(last);
  if (start.month === end.month) return `${bsMonthName(start.month, locale)} ${start.year}`;
  const from =
    start.year === end.year
      ? bsMonthName(start.month, locale)
      : `${bsMonthName(start.month, locale)} ${start.year}`;
  return `${from} ${joiner} ${bsMonthName(end.month, locale)} ${end.year}`;
}
