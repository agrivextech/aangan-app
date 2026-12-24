import { useTranslations } from 'use-intl';
import { CheckRow } from '@/components/ui/check-row';
import { Sheet } from '@/components/ui/sheet';
import { Stack } from '@/components/ui/stack';
import { useAlertChoices } from '../hooks/use-alert-choices';

interface AlertChoicesProps {
  isOpen: boolean;
  onClose: () => void;
}

/** Picks which alerts this phone gives, with the app open or closed. */
export function AlertChoices({ isOpen, onClose }: AlertChoicesProps) {
  const t = useTranslations('notifications.choices');
  const { topics, change } = useAlertChoices();
  return (
    <Sheet title={t('title')} description={t('hint')} isOpen={isOpen} onClose={onClose}>
      <Stack gap={2}>
        {topics.map(({ topic, isOn }) => (
          <CheckRow
            key={topic}
            label={t(`${topic}.label`)}
            detail={t(`${topic}.detail`)}
            isChecked={isOn}
            onChange={(next) => change(topic, next)}
          />
        ))}
      </Stack>
    </Sheet>
  );
}
