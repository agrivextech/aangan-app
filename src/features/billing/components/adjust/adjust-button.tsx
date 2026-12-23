import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';
import { Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { control, radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

export interface AdjustButtonProps {
  icon: LucideIcon;
  label: string;
  /** What is set now; empty shows the button as an offer. */
  value?: string;
  onPress: () => void;
}

export function AdjustButton({ icon: Icon, label, value, onPress }: AdjustButtonProps) {
  const colors = useColors();
  const rest = value ? colors.brandTint : colors.surface;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: pressed ? colors.sunken : rest,
          borderColor: value ? colors.brand : colors.line,
        },
      ]}
    >
      <Icon size={18} color={colors.brand} />
      <Stack style={styles.words}>
        <Txt weight="medium" numberOfLines={1}>
          {label}
        </Txt>
        {value ? (
          <Txt size="sm" tone="brand" numberOfLines={1}>
            {value}
          </Txt>
        ) : null}
      </Stack>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(2),
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: control.md,
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: space(3),
    paddingVertical: space(1.5),
  },
  words: { flex: 1 },
});
