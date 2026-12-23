import { useTranslations } from 'use-intl';
import { Segmented } from '@/components/ui/segmented';
import { LOCALE_NAMES, LOCALES } from '@/i18n/config';
import { usePreferences } from '@/lib/storage/preferences';

export function LanguagePick() {
  const t = useTranslations('app.account');
  const { locale, set } = usePreferences();
  return (
    <Segmented
      label={t('language')}
      value={locale}
      options={LOCALES.map((value) => ({ value, label: LOCALE_NAMES[value] }))}
      onChange={(next) => set({ locale: next })}
    />
  );
}
