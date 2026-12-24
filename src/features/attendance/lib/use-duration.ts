import { useTranslations } from 'use-intl';

const HOUR = 60;

/** Minutes worked as "7 h 30 min". */
export function useDuration(): (minutes: number) => string {
  const t = useTranslations('attendance.duration');
  return (total) => {
    const hours = Math.floor(total / HOUR);
    const minutes = total % HOUR;
    if (!hours) return t('minutes', { minutes });
    return minutes ? t('both', { hours, minutes }) : t('hours', { hours });
  };
}
