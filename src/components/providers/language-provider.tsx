import { useMemo, type ReactNode } from 'react';
import { IntlProvider } from 'use-intl';
import { TIME_ZONE } from '@/i18n/config';
import en from '@/i18n/messages/en.json';
import ne from '@/i18n/messages/ne.json';
import { renamed } from '@/lib/product/product';
import { useProduct } from '@/lib/product/product-state';
import { usePreferences } from '@/lib/storage/preferences';

const MESSAGES = { en, ne };

export function LanguageProvider({ children }: { children: ReactNode }) {
  const locale = usePreferences((state) => state.locale);
  const product = useProduct();
  const messages = useMemo(() => renamed(MESSAGES[locale], product, locale), [locale, product]);
  return (
    <IntlProvider locale={locale} messages={messages} timeZone={TIME_ZONE}>
      {children}
    </IntlProvider>
  );
}
