import { ChevronRight } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { control, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Row, Stack } from './stack';
import { Txt } from './txt';

export interface ListRowProps {
  title: string;
  detail?: string;
  /** Before the words, such as an icon. */
  leading?: ReactNode;
  /** After the words, such as an amount. */
  trailing?: ReactNode;
  onPress?: () => void;
  isLast?: boolean;
  isMuted?: boolean;
}

/** One line of a list inside a panel. */
export function ListRow(props: ListRowProps) {
  const { title, detail, leading, trailing, onPress, isLast, isMuted } = props;
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        !isLast && { borderBottomWidth: 1, borderColor: colors.line },
        pressed && { backgroundColor: colors.sunken },
      ]}
    >
      {leading}
      <Stack isGrowing>
        <Txt weight="medium" tone={isMuted ? 'inkMuted' : 'ink'}>
          {title}
        </Txt>
        {detail ? (
          <Txt size="sm" tone="inkMuted">
            {detail}
          </Txt>
        ) : null}
      </Stack>
      <Row gap={2}>
        {trailing}
        {onPress ? <ChevronRight size={18} color={colors.inkFaint} /> : null}
      </Row>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space(3),
    minHeight: control.lg,
    paddingHorizontal: space(4),
    paddingVertical: space(2.5),
  },
});
