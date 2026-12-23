import { Text, type TextProps } from 'react-native';
import type { ColorName } from '@/theme/colors';
import { font, type, type FontWeight, type TypeSize } from '@/theme/tokens';
import { useColors } from '@/theme/use-colors';

export interface TxtProps extends TextProps {
  size?: TypeSize;
  weight?: FontWeight;
  tone?: ColorName;
  align?: 'left' | 'center' | 'right';
  /** Digits of equal width, so columns of money line up. */
  isNumeric?: boolean;
  isStruck?: boolean;
}

/** All text on screen, in the house typeface and one of its few sizes. */
export function Txt(props: TxtProps) {
  const { size = 'base', weight = 'regular', tone = 'ink', align, isNumeric, isStruck } = props;
  const colors = useColors();
  return (
    <Text
      {...props}
      style={[
        type[size],
        { fontFamily: font[weight], color: colors[tone], textAlign: align },
        isNumeric && { fontVariant: ['tabular-nums'] },
        isStruck && { textDecorationLine: 'line-through' },
        props.style,
      ]}
    />
  );
}
