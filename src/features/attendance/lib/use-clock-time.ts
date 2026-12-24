import { useFormatter } from 'use-intl';

export function useClockTime(): (at: string) => string {
  const format = useFormatter();
  return (at) => format.dateTime(new Date(at), { timeStyle: 'short' });
}
