import { CalendarRange } from 'lucide-react-native';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '@/components/ui/button';
import { DateField } from '@/components/ui/date-picker';
import { Field } from '@/components/ui/field';
import { PickerBox } from '@/components/ui/picker-box';
import { QuickPicks } from '@/components/ui/quick-picks';
import { Sheet } from '@/components/ui/sheet';
import { Stack } from '@/components/ui/stack';
import { kathmanduToday } from '@/lib/format/kathmandu-time';
import { useDayLabel } from '../hooks/use-day-label';
import { presetOf, presetRange, RANGE_PRESETS, type ReportRange } from '../lib/range';

export interface RangePickerProps {
  range: ReportRange;
  onChange: (range: ReportRange) => void;
}

/** The days a report covers: a usual stretch in one tap, or any two dates. */
export function RangePicker({ range, onChange }: RangePickerProps) {
  const t = useTranslations('reports.range');
  const [isOpen, setIsOpen] = useState(false);
  const { name, dates } = useRangeWords(range);
  const pick = (next: ReportRange) => {
    onChange(next);
    setIsOpen(false);
  };
  return (
    <>
      <PickerBox
        label={t('label')}
        text={name}
        aside={dates}
        placeholder={t('label')}
        icon={CalendarRange}
        onPress={() => setIsOpen(true)}
      />
      {isOpen ? <RangeSheet range={range} onPick={pick} onClose={() => setIsOpen(false)} /> : null}
    </>
  );
}

function useRangeWords(range: ReportRange) {
  const t = useTranslations('reports.range');
  const dayLabel = useDayLabel();
  const { from, to } = range;
  const dates =
    from === to
      ? dayLabel(from, 'short')
      : `${dayLabel(from, 'short')} ${t('until')} ${dayLabel(to, 'short')}`;
  return { name: t(presetOf(range) ?? 'custom'), dates };
}

interface RangeSheetProps {
  range: ReportRange;
  onPick: (range: ReportRange) => void;
  onClose: () => void;
}

function RangeSheet({ range, onPick, onClose }: RangeSheetProps) {
  const t = useTranslations('reports');
  const [from, setFrom] = useState(range.from);
  const [to, setTo] = useState(range.to);
  const today = kathmanduToday();
  return (
    <Sheet
      isOpen
      onClose={onClose}
      title={t('pickDates')}
      footer={
        <Button
          isWide
          size="lg"
          label={t('apply')}
          isDisabled={!from || !to || from > to}
          onPress={() => onPick({ from, to })}
        />
      }
    >
      <Stack gap={4}>
        <QuickPicks
          picks={RANGE_PRESETS.map((preset) => ({ value: preset, label: t(`range.${preset}`) }))}
          onPick={(preset) => onPick(presetRange(preset))}
        />
        <Field label={t('range.from')}>
          <DateField label={t('range.from')} value={from} max={today} onChange={setFrom} />
        </Field>
        <Field label={t('range.to')}>
          <DateField label={t('range.to')} value={to} min={from} max={today} onChange={setTo} />
        </Field>
      </Stack>
    </Sheet>
  );
}
