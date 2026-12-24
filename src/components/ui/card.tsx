import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { ColorName } from '@/theme/colors';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

export interface CardProps {
  label: string;
  onPress: () => void;
  /** A colour for the edge when the card needs someone now. */
  edge?: ColorName;
  /** Buttons under the part that opens. */
  actions?: ReactNode;
  children: ReactNode;
}

/** Something to open, with its own actions below. */
export function Card({ label, onPress, edge = 'line', actions, children }: CardProps) {
  const colors = useColors();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors[edge] }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={({ pressed }) => [styles.body, pressed && { backgroundColor: colors.sunken }]}
      >
        {children}
      </Pressable>
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.md, overflow: 'hidden', flexGrow: 1 },
  body: { gap: space(2), padding: space(3.5) },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space(2),
    paddingHorizontal: space(3.5),
    paddingBottom: space(3.5),
  },
});
