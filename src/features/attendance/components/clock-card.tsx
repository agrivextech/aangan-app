import { Fingerprint } from 'lucide-react-native';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { Note } from '@/components/ui/note';
import { Panel } from '@/components/ui/panel';
import { Stack } from '@/components/ui/stack';
import { toast } from '@/components/ui/toast-store';
import { Txt } from '@/components/ui/txt';
import { useMe } from '@/features/auth';
import { useErrorMessage } from '@/i18n/use-error-message';
import { usePunch, type Clock } from '../api/use-clock';
import { useClockTime } from '../lib/use-clock-time';
import { useDuration } from '../lib/use-duration';

/** Whether the person is at work now, and the button that changes it. */
export function ClockCard({ clock }: { clock: Clock }) {
  const t = useTranslations('attendance');
  const timeOf = useClockTime();
  const duration = useDuration();
  const { isIn, since, workedMinutes } = clock;
  const title = since ? t(isIn ? 'inSince' : 'outSince', { time: timeOf(since) }) : t('notIn');
  return (
    <Panel>
      <Stack pad={4} gap={3}>
        <Stack gap={0.5}>
          <Txt size="lg" weight="semibold">
            {title}
          </Txt>
          <Txt tone="inkMuted">{t('workedToday', { time: duration(workedMinutes) })}</Txt>
        </Stack>
        {clock.usesPhone ? (
          <PunchButton isIn={isIn} isPhoneWaiting={clock.isPhoneWaiting} />
        ) : (
          <Note text={t(clock.usesMachine ? 'atMachine' : 'notHere')} />
        )}
      </Stack>
    </Panel>
  );
}

function PunchButton({ isIn, isPhoneWaiting }: Pick<Clock, 'isIn' | 'isPhoneWaiting'>) {
  const t = useTranslations('attendance');
  const errorMessage = useErrorMessage();
  const timeOf = useClockTime();
  const { data: me } = useMe();
  const punch = usePunch();
  const label = t(isIn ? 'clockOut' : 'clockIn');
  const press = () => {
    if (!me) return;
    punch.mutate(
      { userId: me.id, prompt: label },
      {
        onSuccess: (now) => {
          if (!now?.since) return;
          toast.success(t(now.isIn ? 'clockedIn' : 'clockedOut', { time: timeOf(now.since) }));
        },
      },
    );
  };
  return (
    <Stack gap={3}>
      {punch.error ? (
        <Note tone="danger" text={errorMessage(punch.error)} />
      ) : isPhoneWaiting ? (
        <Note tone="warning" text={t('phoneWaiting')} />
      ) : null}
      <Button
        size="lg"
        icon={Fingerprint}
        label={label}
        isLoading={punch.isPending}
        isDisabled={!me}
        onPress={press}
      />
      <Txt size="sm" tone="inkMuted">
        {t(punch.isPending ? 'looking' : 'howItWorks')}
      </Txt>
    </Stack>
  );
}
