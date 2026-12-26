import { Wrench } from 'lucide-react-native';
import { useFormatter, useTranslations } from 'use-intl';
import { Banner } from '@/components/layout/banners';
import { useOwnLanguage } from '@/i18n/use-own-language';
import { useMaintenance } from '../api/use-service-status';

/** What Aangan says while it is being worked on, and what can still be done here. */
export function MaintenanceBanner({ isSignedIn = true }: { isSignedIn?: boolean }) {
  const t = useTranslations('service.maintenance');
  const format = useFormatter();
  const own = useOwnLanguage();
  const maintenance = useMaintenance();
  if (!maintenance) return null;
  const { messageEn, messageNe, until } = maintenance;
  const time =
    until && format.dateTime(new Date(until), { dateStyle: 'medium', timeStyle: 'short' });
  const text = [own(messageEn, messageNe), isSignedIn && t('hint'), time && t('until', { time })];
  return <Banner icon={Wrench} text={text.filter(Boolean).join(' ')} />;
}
