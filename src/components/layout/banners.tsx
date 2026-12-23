import { CloudUpload, TriangleAlert, WifiOff, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { dismissFailed } from '@/lib/offline/outbox';
import { useOnline } from '@/lib/offline/use-online';
import { useOutbox } from '@/lib/offline/use-outbox';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

/** Says plainly that the screen may be behind, and what happens to orders sent meanwhile. */
export function OfflineBanner() {
  const t = useTranslations('shell.offline');
  const isOnline = useOnline();
  const { waiting, failed } = useOutbox();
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
        <Banner icon={CloudUpload} text={t('sending', { count: sends })} />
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

export interface BannerProps {
  icon: LucideIcon;
  text: string;
  tone?: 'warning' | 'danger';
  action?: ReactNode;
}

/** One line across the whole screen, for what affects everything on it. */
export function Banner({ icon: Icon, text, tone = 'warning', action }: BannerProps) {
  const colors = useColors();
  const backgroundColor = tone === 'danger' ? colors.dangerTint : colors.warningTint;
  return (
    <Row
      gap={2}
      accessibilityLiveRegion="polite"
      style={{ backgroundColor, paddingHorizontal: space(4), paddingVertical: space(2) }}
    >
      <Icon size={18} color={colors[tone]} />
      <Stack isGrowing>
        <Txt size="sm">{text.trim()}</Txt>
      </Stack>
      {action}
    </Row>
  );
}
