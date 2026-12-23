import type { ReactNode } from 'react';
import { IntlProvider } from 'use-intl';
import { TIME_ZONE } from '@/i18n/config';
import en from '@/i18n/messages/en.json';
import ne from '@/i18n/messages/ne.json';
import { usePreferences } from '@/lib/storage/preferences';

const MESSAGES = { en, ne };

export function LanguageProvider({ children }: { children: ReactNode }) {
  const locale = usePreferences((state) => state.locale);
  return (
    <IntlProvider locale={locale} messages={MESSAGES[locale]} timeZone={TIME_ZONE}>
      {children}
    </IntlProvider>
  );
}
