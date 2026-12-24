import { useFormatter, useTranslations } from 'use-intl';
import { Panel } from '@/components/ui/panel';
import { Section } from '@/components/ui/section';
import { useMyDays, type AttendanceDay } from '../api/use-clock';
import { DayRow } from './day-row';

/** A day nobody planned and nobody worked says nothing. */
const isWorthShowing = ({ status, firstIn }: AttendanceDay) => status !== 'UNPLANNED' || !!firstIn;

/** The person's own last two weeks, the newest first. */
export function MyDays() {
  const t = useTranslations('attendance');
  const format = useFormatter();
  const { data } = useMyDays();
  // Before the day turns over in the small hours, the calendar is a day ahead of the café.
  const days = data?.days.filter((day) => day.date <= data.today && isWorthShowing(day)).reverse();
  if (!days?.length) return null;
  return (
    <Section title={t('myDays')}>
      <Panel>
        {days.map((day, index) => (
          <DayRow
            key={day.date}
            title={format.dateTime(new Date(day.date), {
              weekday: 'short',
              day: 'numeric',
              month: 'short',
            })}
            day={day}
            isLast={index === days.length - 1}
          />
        ))}
      </Panel>
    </Section>
  );
}
