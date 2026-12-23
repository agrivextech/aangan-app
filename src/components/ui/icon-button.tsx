import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import type { ColorName } from '@/theme/colors';
import { control, radius } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Txt } from './txt';

export interface IconButtonProps {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  tone?: ColorName;
  hasBorder?: boolean;
  isDisabled?: boolean;
  /** A small number on the corner; nothing shows at zero. */
  count?: number;
}

const MOST_SHOWN = 99;

export function IconButton(props: IconButtonProps) {
  const { icon: Icon, label, onPress, tone = 'inkMuted', hasBorder, isDisabled, count } = props;
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!isDisabled }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        hasBorder && { borderWidth: 1, borderColor: colors.lineStrong },
        { backgroundColor: pressed ? colors.sunken : hasBorder ? colors.surface : 'transparent' },
        isDisabled && styles.off,
      ]}
    >
      <Icon size={20} color={colors[tone]} />
      {count ? (
        <View style={[styles.count, { backgroundColor: colors.danger }]}>
          <Txt size="xs" weight="semibold" tone="onDanger">
            {Math.min(count, MOST_SHOWN)}
          </Txt>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: control.md,
    height: control.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  count: {
    position: 'absolute',
    top: 4,
    right: 2,
    minWidth: 18,
    alignItems: 'center',
    borderRadius: 9,
    paddingHorizontal: 4,
  },
  off: { opacity: 0.4 },
});
