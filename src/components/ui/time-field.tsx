import { Clock } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { control, radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { PickerBox } from './picker-box';
import { Section } from './section';
import { Sheet } from './sheet';
import { Row } from './stack';
import { Txt } from './txt';

export interface TimeFieldProps {
  label: string;
  /** HH:MM on a 24-hour clock. */
  value: string;
  onChange: (time: string) => void;
  isInvalid?: boolean;
}

const MINUTE_STEP = 5;
const pad = (value: number) => String(value).padStart(2, '0');
const HOURS = Array.from({ length: 24 }, (_, hour) => pad(hour));
const MINUTES = Array.from({ length: 60 / MINUTE_STEP }, (_, i) => pad(i * MINUTE_STEP));

/** The one time control: an hour, then a minute, which closes it. */
export function TimeField({ label, value, onChange, isInvalid }: TimeFieldProps) {
  const t = useTranslations('picker');
  const [isOpen, setIsOpen] = useState(false);
  const [hour = '', minute = ''] = value.split(':');
  return (
    <>
      <PickerBox
        label={label}
        icon={Clock}
        text={value || undefined}
        placeholder={t('pickTime')}
        isInvalid={isInvalid}
        onPress={() => setIsOpen(true)}
      />
      <Sheet isOpen={isOpen} onClose={() => setIsOpen(false)} title={label}>
        <Choices
          title={t('hours')}
          values={HOURS}
          chosen={hour}
          onPick={(next) => onChange(`${next}:${minute || '00'}`)}
        />
        <Choices
          title={t('minutes')}
          values={MINUTES}
          chosen={minute}
          onPick={(next) => {
            onChange(`${hour || '00'}:${next}`);
            setIsOpen(false);
          }}
        />
      </Sheet>
    </>
  );
}

interface ChoicesProps {
  title: string;
  values: string[];
  chosen: string;
  onPick: (value: string) => void;
}

function Choices({ title, values, chosen, onPick }: ChoicesProps) {
  const colors = useColors();
  return (
    <Section title={title}>
      <Row isWrapped>
        {values.map((value) => {
          const isOn = value === chosen;
          return (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityState={{ selected: isOn }}
              onPress={() => onPick(value)}
              style={[styles.choice, isOn && { backgroundColor: colors.brand }]}
            >
              <Txt size="md" isNumeric tone={isOn ? 'onBrand' : 'ink'}>
                {value}
              </Txt>
            </Pressable>
          );
        })}
      </Row>
    </Section>
  );
}

const styles = StyleSheet.create({
  choice: {
    width: `${100 / 6}%`,
    height: control.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    marginBottom: space(1),
  },
});
