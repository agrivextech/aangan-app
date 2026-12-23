const intlLocale = (locale: string) => (locale === 'ne' ? 'ne-NP' : 'en-GB');

const format = (day: string, locale: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(intlLocale(locale), { ...options, timeZone: 'UTC' }).format(
    new Date(`${day}T00:00:00Z`),
  );

export const monthTitle = (day: string, locale: string) =>
  format(day, locale, { month: 'long', year: 'numeric' });

export const shortDay = (day: string, locale: string) =>
  format(day, locale, { day: 'numeric', month: 'short', year: 'numeric' });

export const longDay = (day: string, locale: string) =>
  format(day, locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

const A_SUNDAY = 29;

export const weekdayNames = (locale: string) =>
  Array.from({ length: 7 }, (_, i) =>
    format(new Date(Date.UTC(2026, 10, A_SUNDAY + i)).toISOString().slice(0, 10), locale, {
      weekday: 'short',
    }),
  );
