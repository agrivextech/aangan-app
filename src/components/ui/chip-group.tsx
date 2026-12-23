import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Txt } from './txt';

export interface Chip<T extends string | null> {
  id: T;
  label: string;
}

export interface ChipGroupProps<T extends string | null> {
  label: string;
  chips: Chip<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** A single-choice filter row that scrolls sideways. */
export function ChipGroup<T extends string | null>(props: ChipGroupProps<T>) {
  const { label, chips, value, onChange } = props;
  const colors = useColors();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={styles.scroller}
      contentContainerStyle={styles.row}
    >
      {chips.map((chip) => {
        const isOn = chip.id === value;
        return (
          <Pressable
            key={chip.id ?? 'all'}
            accessibilityRole="radio"
            accessibilityState={{ checked: isOn }}
            onPress={() => onChange(chip.id)}
            style={[
              styles.chip,
              {
                backgroundColor: isOn ? colors.ink : colors.surface,
                borderColor: isOn ? colors.ink : colors.line,
              },
            ]}
          >
            <Txt weight="medium" tone={isOn ? 'surface' : 'ink'}>
              {chip.label}
            </Txt>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroller: { flexGrow: 0 },
  row: { gap: space(2), paddingHorizontal: space(4) },
  chip: {
    height: 42,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: space(3.5),
  },
});
