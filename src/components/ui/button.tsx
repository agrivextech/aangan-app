import type { LucideIcon } from 'lucide-react-native';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import type { Colors } from '@/theme/colors';
import { control, radius, space, type ControlSize } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Txt } from './txt';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

export interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: ControlSize;
  icon?: LucideIcon;
  isLoading?: boolean;
  isDisabled?: boolean;
  /** Fills the row it sits in. */
  isWide?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

/** Fill, pressed fill, text and border of each kind of button. */
function lookOf(variant: Variant, c: Colors) {
  switch (variant) {
    case 'primary':
      return { fill: c.brand, pressed: c.brandPressed, text: 'onBrand', border: c.brand } as const;
    case 'danger':
      return {
        fill: c.danger,
        pressed: c.dangerPressed,
        text: 'onDanger',
        border: c.danger,
      } as const;
    case 'secondary':
      return { fill: c.surface, pressed: c.sunken, text: 'ink', border: c.lineStrong } as const;
    case 'ghost':
      return {
        fill: 'transparent',
        pressed: c.sunken,
        text: 'brand',
        border: 'transparent',
      } as const;
  }
}

export function Button(props: ButtonProps) {
  const { label, onPress, variant = 'primary', size = 'md', icon: Icon, isLoading, isWide } = props;
  const colors = useColors();
  const look = lookOf(variant, colors);
  const isOff = props.isDisabled || isLoading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!isOff, busy: !!isLoading }}
      disabled={isOff}
      hitSlop={size === 'sm' ? 6 : undefined}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { minHeight: control[size], paddingHorizontal: space(size === 'sm' ? 3 : 4) },
        { backgroundColor: pressed ? look.pressed : look.fill, borderColor: look.border },
        isWide && styles.wide,
        isOff && styles.off,
        props.style,
      ]}
    >
      {isLoading ? <ActivityIndicator size="small" color={colors[look.text]} /> : null}
      {Icon && !isLoading ? <Icon size={18} color={colors[look.text]} /> : null}
      <Txt
        size={size === 'sm' ? 'sm' : size === 'lg' ? 'md' : 'base'}
        weight="medium"
        tone={look.text}
        numberOfLines={2}
        align="center"
        style={styles.label}
      >
        {label}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(2),
    paddingVertical: space(1.5),
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  // Three in a wrapping row break onto a second line instead of cutting their words.
  wide: { flex: 1, minWidth: 124, alignSelf: 'stretch' },
  off: { opacity: 0.45 },
  label: { flexShrink: 1 },
});
