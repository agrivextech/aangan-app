import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Row, Stack } from '@/components/ui/stack';
import { Txt } from '@/components/ui/txt';
import { space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { compactRupees, labelStep, niceCeiling, ticksFor } from './scale';

export interface ColumnPoint {
  key: string;
  /** Under the axis. */
  label: string;
  value: number;
  /** What the readout says when this column is picked. */
  title: string;
  detail: string;
}

export interface ColumnChartProps {
  label: string;
  points: ColumnPoint[];
  /** Said instead of the chart when every column is zero. */
  empty: string;
}

const PLOT_HEIGHT = 150;
const GRID_LINES = 4;
const LABEL_WIDTH = 44;

/** One column per hour or day. Tapping one reads it out; the highest is read out first. */
export function ColumnChart({ label, points, empty }: ColumnChartProps) {
  const [picked, setPicked] = useState<string | null>(null);
  const max = Math.max(0, ...points.map((point) => point.value));
  const best = points.find((point) => point.value === max);
  const current = points.find((point) => point.key === picked) ?? best;
  if (max === 0 || !current) return <Txt tone="inkMuted">{empty}</Txt>;
  return (
    <Stack gap={5} accessibilityLabel={label}>
      <Stack>
        <Txt size="sm" tone="inkMuted">
          {current.title}
        </Txt>
        <Txt weight="medium">{current.detail}</Txt>
      </Stack>
      <View>
        <Grid max={max} />
        <Row align="flex-end" style={styles.plot}>
          {points.map((point) => (
            <Column
              key={point.key}
              point={point}
              top={niceCeiling(max)}
              isPicked={point.key === current.key}
              onPick={() => setPicked(point.key)}
            />
          ))}
        </Row>
      </View>
      <AxisLabels points={points} />
    </Stack>
  );
}

function Grid({ max }: { max: number }) {
  const colors = useColors();
  return (
    <View style={StyleSheet.absoluteFill}>
      {ticksFor(max, GRID_LINES).map((tick, index) => (
        <View
          key={tick}
          style={[
            styles.line,
            { bottom: (index / GRID_LINES) * PLOT_HEIGHT, borderColor: colors.line },
          ]}
        >
          <Txt size="xs" tone="inkFaint" isNumeric style={styles.tick}>
            {compactRupees(tick)}
          </Txt>
        </View>
      ))}
    </View>
  );
}

interface ColumnProps {
  point: ColumnPoint;
  top: number;
  isPicked: boolean;
  onPick: () => void;
}

/** The whole height answers a tap, so a short column is as easy to pick as a tall one. */
function Column({ point, top, isPicked, onPick }: ColumnProps) {
  const colors = useColors();
  const height = (point.value / top) * PLOT_HEIGHT;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${point.title}, ${point.detail}`}
      onPress={onPick}
      style={styles.column}
    >
      <View
        style={[
          styles.bar,
          { height: point.value > 0 ? Math.max(2, height) : 0 },
          { backgroundColor: colors.chart1, opacity: isPicked ? 1 : 0.55 },
        ]}
      />
    </Pressable>
  );
}

function AxisLabels({ points }: { points: ColumnPoint[] }) {
  const [width, setWidth] = useState(0);
  const step = labelStep(
    points.length,
    Math.max(1, Math.floor((width - TICK_WIDTH) / LABEL_WIDTH)),
  );
  return (
    <Row style={styles.axis} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {points.map((point, index) => (
        <View key={point.key} style={styles.column}>
          {width && index % step === 0 ? (
            <Txt size="xs" tone="inkMuted" isNumeric style={styles.label}>
              {point.label}
            </Txt>
          ) : null}
        </View>
      ))}
    </Row>
  );
}

const TICK_WIDTH = 36;

const styles = StyleSheet.create({
  plot: { height: PLOT_HEIGHT, paddingLeft: TICK_WIDTH },
  axis: { paddingLeft: TICK_WIDTH, marginTop: -space(3) },
  line: { position: 'absolute', left: 0, right: 0, borderBottomWidth: 1 },
  tick: { position: 'absolute', left: 0, bottom: 0 },
  column: { flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  bar: { width: '72%', maxWidth: 28, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  // Wider than its column, so a date is not cut to its first letter.
  // flexShrink 0, or a narrow column squeezes it back.
  label: { width: LABEL_WIDTH, flexShrink: 0, textAlign: 'center' },
});
