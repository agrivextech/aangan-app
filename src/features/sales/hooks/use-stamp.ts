import { useFormatter } from 'use-intl';

/** A moment as date and time in Nepal, whatever the phone is set to. */
export function useStamp(): (moment: string) => string {
  const format = useFormatter();
  return (moment) =>
    format.dateTime(new Date(moment), {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Kathmandu',
    });
}
