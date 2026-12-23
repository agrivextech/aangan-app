import { useMemo } from 'react';
import Svg, { Path, Rect } from 'react-native-svg';
import { qrPath } from '../lib/qr-path';

export interface QrCodeProps {
  value: string;
  label: string;
  /** Side of the square, in points. */
  size: number;
}

const QUIET_ZONE = 2;

/** Always black on white, even in the night theme, so every phone can read it. */
export function QrCode({ value, label, size }: QrCodeProps) {
  const code = useMemo(() => qrPath(value), [value]);
  const box = code.size + QUIET_ZONE * 2;
  return (
    <Svg
      accessibilityRole="image"
      accessibilityLabel={label}
      width={size}
      height={size}
      viewBox={`${-QUIET_ZONE} ${-QUIET_ZONE} ${box} ${box}`}
    >
      <Rect x={-QUIET_ZONE} y={-QUIET_ZONE} width={box} height={box} fill="#fff" />
      <Path d={code.d} fill="#000" />
    </Svg>
  );
}
