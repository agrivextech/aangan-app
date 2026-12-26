import Constants from 'expo-constants';
import { Download } from 'lucide-react-native';
import { Linking } from 'react-native';
import { useTranslations } from 'use-intl';
import { Banner } from '@/components/layout/banners';
import { Button } from '@/components/ui/button';
import { useServiceStatus } from '../api/use-service-status';
import { isOlder } from '../lib/app-version';

const STORE = `https://play.google.com/store/apps/details?id=${Constants.expoConfig?.android?.package}`;

/** Stays until the app is new enough. Nobody is thrown out in the middle of an order. */
export function UpdateBanner() {
  const t = useTranslations('app.update');
  const { oldest, downloadUrl } = useServiceStatus().data?.app ?? {};
  const version = Constants.expoConfig?.version;
  if (!version || !oldest || !isOlder(version, oldest)) return null;
  return (
    <Banner
      icon={Download}
      tone="danger"
      text={t('title', { version: oldest })}
      action={
        <Button
          size="sm"
          label={t('action')}
          onPress={() => void Linking.openURL(downloadUrl ?? STORE)}
        />
      }
    />
  );
}
