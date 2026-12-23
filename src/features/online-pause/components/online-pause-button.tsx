import { Globe, Pause, Play } from 'lucide-react-native';
import { useState } from 'react';
import { useFormatter, useTranslations } from 'use-intl';
import { IconButton } from '@/components/ui/icon-button';
import { MenuSheet } from '@/components/ui/menu-sheet';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { useOnlineStatus, usePauseOnline } from '../use-online-status';

const PAUSES = [30, 60, 120] as const;

/** For a kitchen that can't keep up: stops new web orders for a while. */
export function OnlinePauseButton() {
  const t = useTranslations('onlinePause');
  const format = useFormatter();
  const status = useOnlineStatus();
  const pause = usePauseOnline();
  const { run } = useMutationFeedback();
  const [isOpen, setIsOpen] = useState(false);
  if (!status.data?.isTakingOrders) return null;
  const { pausedUntil } = status.data;
  const set = (minutes: number) =>
    void run(pause.mutateAsync(minutes), t(minutes ? 'paused' : 'resumed'));
  const time = format.dateTime(new Date(pausedUntil ?? 0), { hour: 'numeric', minute: '2-digit' });
  const label = pausedUntil ? t('pausedUntil', { time }) : t('on');
  const pauses = PAUSES.map((minutes) => ({
    key: String(minutes),
    label: t('pauseFor', { minutes }),
    icon: Pause,
    onPress: () => set(minutes),
  }));
  const resume = { key: 'resume', label: t('resume'), icon: Play, onPress: () => set(0) };
  return (
    <>
      <IconButton
        icon={Globe}
        label={label}
        tone={pausedUntil ? 'danger' : 'success'}
        isDisabled={pause.isPending}
        onPress={() => setIsOpen(true)}
      />
      <MenuSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={label}
        actions={pausedUntil ? [resume, ...pauses] : pauses}
      />
    </>
  );
}
