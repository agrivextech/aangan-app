import { CalendarClock } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { ListRow } from '@/components/ui/list-row';
import { Panel } from '@/components/ui/panel';
import { useCan } from '@/features/auth';
import { minuteToTime } from '@/lib/format/clock';
import { useColors } from '@/theme/use-colors';
import { useDailySummary } from '../api/use-daily-summary';
import { SummarySheet } from './summary-sheet';

/** Shown to people who see reports: the day's figures, sent to them. */
export function DailySummaryPanel() {
  return useCan()('report.view') ? <SummaryRow /> : null;
}

function SummaryRow() {
  const t = useTranslations('dailySummary');
  const colors = useColors();
  const { data } = useDailySummary();
  const [isOpen, setIsOpen] = useState(false);
  if (!data) return null;
  return (
    <Panel>
      <ListRow
        title={t('title')}
        detail={data.isOn ? t('on', { time: minuteToTime(data.sendsAtMinute) }) : t('off')}
        leading={<CalendarClock size={20} color={colors.brand} />}
        isLast
        onPress={() => setIsOpen(true)}
      />
      <SummarySheet saved={data} isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </Panel>
  );
}
