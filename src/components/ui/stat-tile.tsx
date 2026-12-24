import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useContentWidth } from '@/hooks/use-content-width';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Skeleton } from './skeleton';
import { Row } from './stack';
import { Txt } from './txt';

export interface StatTileProps {
  label: string;
  /** Left out while it loads. */
  value?: string | number;
  detail?: string;
  badge?: ReactNode;
}

const FOUR_ACROSS = 760;
const SMALL_PHONE = 350;

/** "Rs" stays on the line of its amount. */
const unbroken = (value: string | number) => String(value).replaceAll(' ', '\u00a0');

/** One number with what it means; two fit side by side on a phone, four on a tablet. */
export function StatTile({ label, value, detail, badge }: StatTileProps) {
  const colors = useColors();
  const width = useContentWidth();
  return (
    <View
      style={[
        styles.tile,
        width >= FOUR_ACROSS && styles.quarter,
        { backgroundColor: colors.surface, borderColor: colors.line },
      ]}
    >
      <Txt size="sm" tone="inkMuted">
        {label}
      </Txt>
      {value === undefined ? (
        <Skeleton height={28} width="70%" />
      ) : (
        <Row gap={2} isWrapped>
          <Txt size={width < SMALL_PHONE ? 'md' : 'lg'} weight="semibold" isNumeric>
            {unbroken(value)}
          </Txt>
          {badge}
        </Row>
      )}
      {detail ? (
        <Txt size="sm" tone="inkMuted">
          {detail}
        </Txt>
      ) : null}
    </View>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return (
    <Row gap={2.5} isWrapped align="stretch">
      {children}
    </Row>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexGrow: 1,
    flexBasis: '45%',
    gap: space(1),
    borderWidth: 1,
    borderRadius: radius.md,
    padding: space(3.5),
  },
  quarter: { flexBasis: '20%' },
});
