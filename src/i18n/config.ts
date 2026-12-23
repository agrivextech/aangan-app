export const LOCALES = ['en', 'ne'] as const;
export type Locale = (typeof LOCALES)[number];

/** Each language in its own script, so people find theirs whatever is on now. */
export const LOCALE_NAMES: Record<Locale, string> = { en: 'English', ne: 'नेपाली' };

export const TIME_ZONE = 'Asia/Kathmandu';
