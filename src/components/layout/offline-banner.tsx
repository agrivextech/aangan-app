import { CloudUpload, TriangleAlert, WifiOff } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { useServiceStatus } from '@/features/service';
import { dismissFailed } from '@/lib/offline/outbox';
import { useOnline } from '@/lib/offline/use-online';
import { useOutbox } from '@/lib/offline/use-outbox';
import { Banner } from './banners';

/** Says plainly that the screen may be behind, and what happens to orders sent meanwhile. */
export function OfflineBanner() {
  const t = useTranslations('shell.offline');
  const isOnline = useOnline();
  const { waiting, failed } = useOutbox();
  const isShut = !!useServiceStatus().data?.maintenance;
  const sends = waiting.filter((item) => item.kind === 'order.fire').length;
  return (
    <>
      {!isOnline ? (
        <Banner
          icon={WifiOff}
          text={`${t('title')}. ${t('hint')} ${sends ? t('waiting', { count: sends }) : ''}`}
        />
      ) : null}
      {isOnline && sends ? (
        <Banner icon={CloudUpload} text={t(isShut ? 'waiting' : 'sending', { count: sends })} />
      ) : null}
      {failed.length ? (
        <Banner
          icon={TriangleAlert}
          tone="danger"
          text={t('failed', { count: failed.length, reason: failed[0]?.message ?? '' })}
          action={
            <Button
              size="sm"
              variant="secondary"
              label={t('dismiss')}
              onPress={() => void dismissFailed()}
            />
          }
        />
      ) : null}
    </>
  );
}
