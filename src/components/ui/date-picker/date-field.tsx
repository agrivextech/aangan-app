import { CalendarDays } from 'lucide-react-native';
import { useState } from 'react';
import { useLocale, useTranslations } from 'use-intl';
import { kathmanduToday } from '@/lib/format/kathmandu-time';
import { Button } from '../button';
import { PickerBox } from '../picker-box';
import { Sheet } from '../sheet';
import { formatBs } from './bikram-sambat';
import { Calendar } from './calendar';
import { isIsoDay, isOutside } from './calendar-math';
import { shortDay } from './date-names';

export interface DateFieldProps {
  label: string;
  /** YYYY-MM-DD, or empty. */
  value: string;
  onChange: (day: string) => void;
  min?: string;
  max?: string;
  isInvalid?: boolean;
}

/** The one date control: picked on a calendar that shows the Nepali days too. */
export function DateField({ label, value, onChange, min, max, isInvalid }: DateFieldProps) {
  const t = useTranslations('picker');
  const locale = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const today = kathmanduToday();
  const hasDay = isIsoDay(value);
  const pick = (day: string) => {
    onChange(day);
    setIsOpen(false);
  };
  return (
    <>
      <PickerBox
        label={label}
        icon={CalendarDays}
        text={hasDay ? shortDay(value, locale) : undefined}
        aside={hasDay ? formatBs(value, locale) : undefined}
        placeholder={t('pickDate')}
        isInvalid={isInvalid}
        onPress={() => setIsOpen(true)}
      />
      <Sheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={label}
        footer={
          isOutside(today, min, max) ? undefined : (
            <Button isWide variant="secondary" label={t('today')} onPress={() => pick(today)} />
          )
        }
      >
        <Calendar value={value} min={min} max={max} onSelect={pick} />
      </Sheet>
    </>
  );
}
