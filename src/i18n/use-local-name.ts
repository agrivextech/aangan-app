import { useLocale } from 'use-intl';

export interface Named {
  name: string;
  nameNe?: string | null;
}

/** Menu names in Nepali when the till is set to Nepali and the item has one. */
export function useLocalName(): (thing: Named) => string {
  const locale = useLocale();
  return (thing) => (locale === 'ne' && thing.nameNe ? thing.nameNe : thing.name);
}
