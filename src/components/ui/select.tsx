import { Check, ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { control, radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Row, Stack } from './stack';
import { Sheet } from './sheet';
import { Txt } from './txt';

export interface SelectOption {
  value: string;
  label: string;
  detail?: string;
}

export interface SelectProps {
  /** Heads the list and names the control. */
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  isInvalid?: boolean;
}

/** One choice from a list that opens as a sheet. */
export function Select({ label, value, options, onChange, placeholder, isInvalid }: SelectProps) {
  const colors = useColors();
  const [isOpen, setIsOpen] = useState(false);
  const chosen = options.find((option) => option.value === value);
  return (
    <>
      <Pressable
        accessibilityRole="combobox"
        accessibilityLabel={label}
        accessibilityValue={{ text: chosen?.label }}
        onPress={() => setIsOpen(true)}
        style={[
          styles.box,
          { backgroundColor: colors.surface },
          { borderColor: isInvalid ? colors.danger : colors.lineStrong },
        ]}
      >
        <Txt size="md" tone={chosen ? 'ink' : 'inkFaint'} numberOfLines={1} style={styles.text}>
          {chosen?.label ?? placeholder ?? ''}
        </Txt>
        <ChevronDown size={18} color={colors.inkMuted} />
      </Pressable>
      <Sheet isOpen={isOpen} onClose={() => setIsOpen(false)} title={label}>
        <Stack>
          {options.map((option) => (
            <OptionRow
              key={option.value}
              option={option}
              isChosen={option.value === value}
              onPress={() => (onChange(option.value), setIsOpen(false))}
            />
          ))}
        </Stack>
      </Sheet>
    </>
  );
}

interface OptionRowProps {
  option: SelectOption;
  isChosen: boolean;
  onPress: () => void;
}

function OptionRow({ option, isChosen, onPress }: OptionRowProps) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: isChosen }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.option,
        { borderColor: colors.line, backgroundColor: pressed ? colors.sunken : colors.surface },
      ]}
    >
      <Row gap={3} justify="space-between">
        <Stack isGrowing>
          <Txt size="md" weight={isChosen ? 'semibold' : 'regular'}>
            {option.label}
          </Txt>
          {option.detail ? (
            <Txt size="sm" tone="inkMuted">
              {option.detail}
            </Txt>
          ) : null}
        </Stack>
        {isChosen ? <Check size={20} color={colors.brand} /> : null}
      </Row>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    height: control.md,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: space(3),
  },
  text: { flex: 1 },
  option: { minHeight: control.lg, justifyContent: 'center', borderBottomWidth: 1 },
});
