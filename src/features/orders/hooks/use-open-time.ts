import { useTranslations } from 'use-intl';
import { useMinutesSince } from '@/hooks/use-minutes-since';
import { splitMinutes } from '../lib/elapsed';

/** How long an order has been open, ticking once a minute. */
export function useOpenTime(openedAt: string | Date) {
  const t = useTranslations('orders.openFor');
  const minutes = useMinutesSince(openedAt);
  const elapsed = splitMinutes(minutes);
  const label =
    elapsed.unit === 'minutes'
      ? t('minutes', { minutes: elapsed.minutes })
      : elapsed.unit === 'hours'
        ? t('hours', { hours: elapsed.hours, minutes: elapsed.minutes })
        : t('days', { count: elapsed.days });
  return { minutes, label };
}
