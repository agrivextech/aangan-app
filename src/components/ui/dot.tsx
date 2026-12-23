import { View } from 'react-native';
import type { ColorName } from '@/theme/colors';
import { useColors } from '@/theme/use-colors';

const SIZE = 10;

/** The colour that goes with a status word beside it. */
export function Dot({ tone }: { tone: ColorName }) {
  const backgroundColor = useColors()[tone];
  return <View style={{ width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor }} />;
}
