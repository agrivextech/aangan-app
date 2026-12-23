import { View, type ViewProps, type ViewStyle } from 'react-native';
import { space } from '@/theme/tokens';

export interface StackProps extends ViewProps {
  /** Gaps and padding in steps of 4 points. */
  gap?: number;
  pad?: number;
  align?: ViewStyle['alignItems'];
  justify?: ViewStyle['justifyContent'];
  isWrapped?: boolean;
  /** Takes the space that is left. */
  isGrowing?: boolean;
}

function boxStyle({ gap = 0, pad, align, justify, isWrapped, isGrowing }: StackProps) {
  return {
    gap: space(gap),
    padding: pad === undefined ? undefined : space(pad),
    alignItems: align,
    justifyContent: justify,
    ...(isWrapped && { flexWrap: 'wrap' as const }),
    ...(isGrowing && { flex: 1, minWidth: 0 }),
  };
}

/** Things under each other. */
export function Stack({ style, ...props }: StackProps) {
  return <View {...props} style={[boxStyle(props), style]} />;
}

/** Things side by side, centred on one line. */
export function Row({ style, align = 'center', ...props }: StackProps) {
  return (
    <View {...props} style={[{ flexDirection: 'row' }, boxStyle({ ...props, align }), style]} />
  );
}
