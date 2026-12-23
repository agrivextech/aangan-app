import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { control, radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Txt } from './txt';

export interface PickerBoxProps {
  label: string;
  /** What is picked, in words. */
  text?: string;
  /** A second way to say it, such as the Nepali date. */
  aside?: string;
  placeholder: string;
  icon: LucideIcon;
  isInvalid?: boolean;
  onPress: () => void;
}

/** Looks like a text box; tapping it opens a picker. */
export function PickerBox(props: PickerBoxProps) {
  const { label, text, aside, placeholder, icon: Icon, isInvalid, onPress } = props;
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityValue={{ text }}
      onPress={onPress}
      style={[
        styles.box,
        {
          backgroundColor: colors.surface,
          borderColor: isInvalid ? colors.danger : colors.lineStrong,
        },
      ]}
    >
      <Icon size={18} color={colors.inkMuted} />
      <Txt size="md" isNumeric numberOfLines={1} tone={text ? 'ink' : 'inkFaint'}>
        {text ?? placeholder}
      </Txt>
      {aside ? (
        <Txt size="sm" tone="inkMuted" numberOfLines={1} style={styles.aside}>
          {aside}
        </Txt>
      ) : null}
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
  aside: { flex: 1, textAlign: 'right' },
});
