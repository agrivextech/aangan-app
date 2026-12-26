import { useLocale } from 'use-intl';

/** Picks the wording that matches the screen, for texts written in both languages. */
export function useOwnLanguage(): (en: string, ne: string) => string {
  const isNepali = useLocale() === 'ne';
  return (en, ne) => (isNepali ? ne : en);
}
