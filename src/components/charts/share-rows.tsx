import { StyleSheet, View } from 'react-native';
import { Amount } from '@/components/ui/amount';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

export interface ShareRow {
  key: string;
  name: string;
  amount: number;
  detail?: string;
}

/** Amounts in a list, each with a bar for its size against the biggest. */
export function ShareRows({ rows }: { rows: ShareRow[] }) {
  const max = Math.max(1, ...rows.map((row) => row.amount));
  return (
    <Stack gap={3.5} pad={4}>
      {rows.map((row) => (
        <ShareLine key={row.key} row={row} max={max} />
      ))}
    </Stack>
  );
}

function ShareLine({ row, max }: { row: ShareRow; max: number }) {
  const colors = useColors();
  const width = `${Math.max(0, (row.amount / max) * 100)}%` as const;
  return (
    <Stack gap={1}>
      <Row gap={3} justify="space-between">
        <Txt weight="medium" style={styles.name}>
          {row.name}
        </Txt>
        <Amount paisa={row.amount} />
      </Row>
      <View style={[styles.track, { backgroundColor: colors.sunken }]}>
        <View style={[styles.fill, { width, backgroundColor: colors.chart1 }]} />
      </View>
      {row.detail ? (
        <Txt size="sm" tone="inkMuted">
          {row.detail}
        </Txt>
      ) : null}
    </Stack>
  );
}

const styles = StyleSheet.create({
  name: { flex: 1 },
  track: { height: space(1.5), borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
});
