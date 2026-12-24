import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { View } from 'react-native';
import { useTranslations } from 'use-intl';
import { DateField } from '@/components/ui/date-picker';
import { IconButton } from '@/components/ui/icon-button';
import { Controls } from '@/components/ui/controls';
import { Row } from '@/components/ui/stack';
import { addDays } from '@/lib/format/kathmandu-time';

export interface DayPickerProps {
  date: string;
  onChange: (date: string) => void;
}

/** Steps through days; dates are Kathmandu dates, whatever the phone's clock says. */
export function DayPicker({ date, onChange }: DayPickerProps) {
  const t = useTranslations('bookings');
  return (
    <Controls>
      <Row gap={2}>
        <IconButton
          hasBorder
          icon={ChevronLeft}
          label={t('previousDay')}
          onPress={() => onChange(addDays(date, -1))}
        />
        <View style={{ flex: 1 }}>
          <DateField label={t('day')} value={date} onChange={onChange} />
        </View>
        <IconButton
          hasBorder
          icon={ChevronRight}
          label={t('nextDay')}
          onPress={() => onChange(addDays(date, 1))}
        />
      </Row>
    </Controls>
  );
}
