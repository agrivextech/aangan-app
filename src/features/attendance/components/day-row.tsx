import { useTranslations } from 'use-intl';
import { Badge, type BadgeTone } from '@/components/ui/badge';
import { ListRow } from '@/components/ui/list-row';
import type { AttendanceDay } from '../api/use-clock';
import { useClockTime } from '../lib/use-clock-time';
import { useDuration } from '../lib/use-duration';

const TONES: Record<AttendanceDay['status'], BadgeTone> = {
  WORKING: 'success',
  PRESENT: 'neutral',
  WAITING: 'warning',
  ABSENT: 'danger',
  LEAVE: 'brand',
  OFF: 'neutral',
  HOLIDAY: 'neutral',
  UNPLANNED: 'neutral',
};

export interface DayRowProps {
  title: string;
  day: AttendanceDay;
  isLast: boolean;
}

/** One person's day: when they came and left, then the hours or why there are none. */
export function DayRow({ title, day, isLast }: DayRowProps) {
  const t = useTranslations('attendance');
  const detail = useDayDetail(day);
  const duration = useDuration();
  const isWorked = day.status === 'PRESENT' && !day.isOutMissing;
  const label = day.isOutMissing ? t('statuses.outMissing') : t(`statuses.${day.status}`);
  return (
    <ListRow
      title={title}
      detail={detail}
      isLast={isLast}
      trailing={
        <Badge
          label={isWorked ? duration(day.workedMinutes) : label}
          tone={day.isOutMissing ? 'warning' : TONES[day.status]}
        />
      }
    />
  );
}

function useDayDetail(day: AttendanceDay): string | undefined {
  const t = useTranslations('attendance');
  const timeOf = useClockTime();
  const duration = useDuration();
  const { firstIn, lastOut, lateMinutes } = day;
  if (!firstIn) return undefined;
  const times = lastOut
    ? t('fromTo', { start: timeOf(firstIn), end: timeOf(lastOut) })
    : t('from', { start: timeOf(firstIn) });
  return lateMinutes ? `${times}, ${t('late', { time: duration(lateMinutes) })}` : times;
}
