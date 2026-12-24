import { useTranslations } from 'use-intl';
import { Panel } from '@/components/ui/panel';
import { Section } from '@/components/ui/section';
import { useTeamToday } from '../api/use-clock';
import { DayRow } from './day-row';

/** Who is at work now, for managers. */
export function TeamToday() {
  const t = useTranslations('attendance');
  const { data } = useTeamToday(true);
  const rows = (data?.rows ?? []).flatMap(({ userId, name, days: [day] }) =>
    day ? [{ userId, name, day }] : [],
  );
  if (!rows.length) return null;
  const inNow = rows.filter(({ day }) => day.status === 'WORKING').length;
  return (
    <Section title={t('team', { count: inNow })}>
      <Panel>
        {rows.map(({ userId, name, day }, index) => (
          <DayRow key={userId} title={name} day={day} isLast={index === rows.length - 1} />
        ))}
      </Panel>
    </Section>
  );
}
