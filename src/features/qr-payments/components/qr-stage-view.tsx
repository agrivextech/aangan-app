import { CircleAlert, CircleCheck, type LucideIcon, TimerOff } from 'lucide-react-native';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Skeleton } from '@/components/ui/skeleton';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { useErrorMessage } from '@/i18n/use-error-message';
import type { ColorName } from '@/theme/colors';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import type { QrSession } from '../hooks/use-qr-session';
import { clock } from '../lib/stage';
import { QrCode } from './qr-code';

const CODE_SIZE = 260;

/** The code while it can be paid, and in its place what happened once it cannot. */
export function QrStageView({ session }: { session: QrSession }) {
  const t = useTranslations('qrPayments.pay');
  const errorMessage = useErrorMessage();
  const { stage, qr, error } = session;
  switch (stage) {
    case 'preparing':
      return (
        <View accessibilityLabel={t('preparing')}>
          <Skeleton height={CODE_SIZE} width={CODE_SIZE} />
        </View>
      );
    case 'waiting':
    case 'scanned':
      return <LiveCode session={session} payload={qr?.qrPayload ?? ''} />;
    case 'checking':
      return <Notice title={t('checking')} />;
    case 'paid':
      return <Notice icon={CircleCheck} tone="success" title={t('paid')} />;
    case 'ended':
      return <Notice icon={TimerOff} title={t('ended')} hint={t('endedHint')} />;
    case 'review': {
      const hint = t(`reviewHint.${qr?.reviewReason ?? 'UNCONFIRMED'}`);
      return <Notice icon={CircleAlert} tone="warning" title={t('review')} hint={hint} />;
    }
    case 'failed': {
      const hint = error ? errorMessage(error) : undefined;
      return <Notice icon={CircleAlert} tone="danger" title={t('failed')} hint={hint} />;
    }
  }
}

function LiveCode({ session, payload }: { session: QrSession; payload: string }) {
  const t = useTranslations('qrPayments.pay');
  const colors = useColors();
  return (
    <Stack gap={3} align="center">
      <View style={[styles.code, { borderColor: colors.line }]}>
        <QrCode value={payload} label={t('codeLabel')} size={CODE_SIZE} />
      </View>
      <Txt size="md" weight="medium" align="center" accessibilityLiveRegion="polite">
        {t(session.stage === 'scanned' ? 'scanned' : 'scan')}
      </Txt>
      <Txt tone="inkMuted" isNumeric>
        {t('timeLeft', { time: clock(session.secondsLeft) })}
      </Txt>
    </Stack>
  );
}

interface NoticeProps {
  /** Left out while waiting, when a spinner turns instead. */
  icon?: LucideIcon;
  tone?: ColorName;
  title: string;
  hint?: string;
}

function Notice({ icon: Icon, tone = 'inkMuted', title, hint }: NoticeProps) {
  const colors = useColors();
  return (
    <Stack gap={3} align="center" justify="center" style={styles.notice}>
      {Icon ? (
        <Icon size={52} strokeWidth={1.5} color={colors[tone]} />
      ) : (
        <ActivityIndicator size="large" color={colors.brand} />
      )}
      <Txt size="lg" weight="semibold" align="center" accessibilityLiveRegion="polite">
        {title}
      </Txt>
      {hint ? (
        <Txt tone="inkMuted" align="center">
          {hint}
        </Txt>
      ) : null}
    </Stack>
  );
}

const styles = StyleSheet.create({
  code: { borderWidth: 1, borderRadius: radius.md, overflow: 'hidden' },
  notice: { minHeight: CODE_SIZE, maxWidth: 340, paddingHorizontal: space(4) },
});
