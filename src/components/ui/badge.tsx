import { StyleSheet, View } from 'react-native';
import type { ColorName } from '@/theme/colors';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Txt } from './txt';

export type BadgeTone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger';

const LOOKS: Record<BadgeTone, { fill: ColorName; text: ColorName }> = {
  neutral: { fill: 'sunken', text: 'inkMuted' },
  brand: { fill: 'brandTint', text: 'brand' },
  success: { fill: 'successTint', text: 'success' },
  warning: { fill: 'warningTint', text: 'warning' },
  danger: { fill: 'dangerTint', text: 'danger' },
};

/** A status in a word or two. */
export function Badge({ label, tone = 'neutral' }: { label: string; tone?: BadgeTone }) {
  const colors = useColors();
  const look = LOOKS[tone];
  return (
    <View style={[styles.base, { backgroundColor: colors[look.fill] }]}>
      <Txt size="xs" weight="medium" tone={look.text} numberOfLines={1}>
        {label}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: radius.sm,
    paddingHorizontal: space(1.5),
    paddingVertical: space(0.5),
  },
});
