import { View, type DimensionValue } from 'react-native';
import { radius, space } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';
import { Stack } from './stack';

/** A grey block where content is about to appear. */
export function Skeleton({ height, width = '100%' }: { height: number; width?: DimensionValue }) {
  const colors = useColors();
  return (
    <View style={{ height, width, borderRadius: radius.md, backgroundColor: colors.sunken }} />
  );
}

export function SkeletonList({ rows = 5, height = 72 }: { rows?: number; height?: number }) {
  return (
    <Stack gap={3} style={{ padding: space(4) }}>
      {Array.from({ length: rows }, (_, index) => (
        <Skeleton key={index} height={height} />
      ))}
    </Stack>
  );
}
