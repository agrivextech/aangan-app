import { Pressable, StyleSheet } from 'react-native';
import { control, radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Row } from './stack';
import { Txt } from './txt';

export interface QuickPicksProps<T> {
  picks: { value: T; label: string }[];
  onPick: (value: T) => void;
}

/** Usual answers that fill the field above in one tap. */
export function QuickPicks<T extends string | number>({ picks, onPick }: QuickPicksProps<T>) {
  const colors = useColors();
  return (
    <Row gap={2} isWrapped>
      {picks.map(({ value, label }) => (
        <Pressable
          key={value}
          accessibilityRole="button"
          onPress={() => onPick(value)}
          style={({ pressed }) => [
            styles.pick,
            { borderColor: colors.line, backgroundColor: pressed ? colors.sunken : colors.surface },
          ]}
        >
          <Txt weight="medium">{label}</Txt>
        </Pressable>
      ))}
    </Row>
  );
}

const styles = StyleSheet.create({
  pick: {
    minHeight: control.sm,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: space(3),
  },
});
