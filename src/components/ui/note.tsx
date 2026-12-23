import { StyleSheet, View } from 'react-native';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Txt } from './txt';

export interface NoteProps {
  text: string;
  tone?: 'plain' | 'warning' | 'danger';
}

/** A sentence that explains the screen, set apart from what can be tapped. */
export function Note({ text, tone = 'plain' }: NoteProps) {
  const colors = useColors();
  const look = {
    plain: { fill: colors.sunken, text: 'inkMuted' },
    warning: { fill: colors.warningTint, text: 'warning' },
    danger: { fill: colors.dangerTint, text: 'danger' },
  } as const;
  return (
    <View
      accessibilityRole={tone === 'danger' ? 'alert' : undefined}
      style={[styles.note, { backgroundColor: look[tone].fill }]}
    >
      <Txt tone={look[tone].text}>{text}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  note: { borderRadius: radius.sm, paddingHorizontal: space(3.5), paddingVertical: space(2.5) },
});
