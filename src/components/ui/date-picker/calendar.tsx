import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useLocale, useTranslations } from 'use-intl';
import { kathmanduToday } from '@/lib/format/kathmandu-time';
import { control, radius } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { IconButton } from '../icon-button';
import { Row, Stack } from '../stack';
import { Txt } from '../txt';
import { bsOf, bsSpan, formatBs, hasBs } from './bikram-sambat';
import {
  firstOfMonth,
  isIsoDay,
  isOutside,
  monthGrid,
  monthOf,
  shiftDays,
  shiftMonth,
  type MonthView,
} from './calendar-math';
import { longDay, monthTitle, weekdayNames } from './date-names';

export interface CalendarProps {
  value: string;
  min?: string;
  max?: string;
  onSelect: (day: string) => void;
}

/** A month of AD days, each with its Bikram Sambat day under it. */
export function Calendar({ value, min, max, onSelect }: CalendarProps) {
  const [view, setView] = useState(() => monthOf(isIsoDay(value) ? value : kathmanduToday()));
  return (
    <Stack gap={2}>
      <CalendarHeader view={view} onShift={(by) => setView(shiftMonth(view, by))} />
      <Weekdays />
      <View style={styles.grid}>
        {monthGrid(view).map((day) => (
          <DayButton
            key={day}
            day={day}
            isSelected={day === value}
            isInMonth={monthOf(day).month === view.month}
            isDisabled={isOutside(day, min, max)}
            onSelect={onSelect}
          />
        ))}
      </View>
    </Stack>
  );
}

function CalendarHeader({ view, onShift }: { view: MonthView; onShift: (by: number) => void }) {
  const t = useTranslations('picker');
  const locale = useLocale();
  const first = firstOfMonth(view);
  const last = shiftDays(firstOfMonth(shiftMonth(view, 1)), -1);
  return (
    <Row>
      <IconButton icon={ChevronLeft} label={t('previousMonth')} onPress={() => onShift(-1)} />
      <Stack isGrowing align="center">
        <Txt size="md" weight="semibold">
          {monthTitle(first, locale)}
        </Txt>
        <Txt size="sm" tone="inkMuted">
          {bsSpan(first, last, { locale, joiner: t('and') })}
        </Txt>
      </Stack>
      <IconButton icon={ChevronRight} label={t('nextMonth')} onPress={() => onShift(1)} />
    </Row>
  );
}

function Weekdays() {
  const names = weekdayNames(useLocale());
  return (
    <Row>
      {names.map((name) => (
        <Txt key={name} size="sm" tone="inkMuted" style={styles.weekday}>
          {name}
        </Txt>
      ))}
    </Row>
  );
}

interface DayButtonProps {
  day: string;
  isSelected: boolean;
  isInMonth: boolean;
  isDisabled: boolean;
  onSelect: (day: string) => void;
}

function DayButton({ day, isSelected, isInMonth, isDisabled, onSelect }: DayButtonProps) {
  const locale = useLocale();
  const colors = useColors();
  const isToday = day === kathmanduToday();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${longDay(day, locale)}, ${formatBs(day, locale)}`}
      accessibilityState={{ selected: isSelected, disabled: isDisabled }}
      disabled={isDisabled}
      onPress={() => onSelect(day)}
      style={[
        styles.day,
        isSelected && { backgroundColor: colors.brand },
        { borderColor: isToday && !isSelected ? colors.brand : 'transparent' },
        isDisabled && styles.off,
      ]}
    >
      <Txt isNumeric tone={isSelected ? 'onBrand' : isInMonth ? 'ink' : 'inkFaint'}>
        {Number(day.slice(8))}
      </Txt>
      <Txt size="xs" isNumeric tone={isSelected ? 'onBrand' : 'inkFaint'}>
        {hasBs(day) ? bsOf(day).day : null}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: { width: `${100 / 7}%`, textAlign: 'center' },
  day: {
    width: `${100 / 7}%`,
    height: control.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.sm,
  },
  off: { opacity: 0.35 },
});
