import { Pressable, StyleSheet } from 'react-native';
import { control, radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Row } from './stack';
import { Txt } from './txt';

export interface SegmentedProps<Value extends string> {
  label: string;
  value: Value;
  options: { value: Value; label: string }[];
  onChange: (value: Value) => void;
}

/** Two to four ways of looking at the same screen. */
export function Segmented<Value extends string>(props: SegmentedProps<Value>) {
  const { label, value, options, onChange } = props;
  const colors = useColors();
  return (
    <Row
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[styles.box, { borderColor: colors.lineStrong, backgroundColor: colors.surface }]}
    >
      {options.map((option) => {
        const isOn = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: isOn }}
            onPress={() => onChange(option.value)}
            style={[styles.option, isOn && { backgroundColor: colors.sunken }]}
          >
            <Txt weight="medium" tone={isOn ? 'ink' : 'inkMuted'} numberOfLines={1}>
              {option.label}
            </Txt>
          </Pressable>
        );
      })}
    </Row>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderRadius: radius.sm, padding: space(0.5), height: control.md },
  option: {
    // A longer name takes more of the row than a short one.
    flexGrow: 1,
    flexShrink: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm - 1,
    paddingHorizontal: space(1.5),
  },
});
