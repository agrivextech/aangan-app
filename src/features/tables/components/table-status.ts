import type { ViewStyle } from 'react-native';
import type { ColorName } from '@/theme/colors';
import type { Table } from '../types';

export interface TableLook {
  fill: ColorName;
  border: ColorName;
  dot: ColorName;
  borderStyle?: ViewStyle['borderStyle'];
}

/** One look per status: a surface tint plus a solid dot, never colour alone. */
export const TABLE_LOOKS: Record<Table['status'], TableLook> = {
  FREE: { fill: 'surface', border: 'line', dot: 'success' },
  OCCUPIED: { fill: 'brandTint', border: 'brand', dot: 'brand' },
  BILLED: { fill: 'warningTint', border: 'warning', dot: 'warning' },
  RESERVED: { fill: 'surface', border: 'lineStrong', dot: 'inkMuted', borderStyle: 'dashed' },
  CLEANING: { fill: 'sunken', border: 'line', dot: 'inkFaint' },
};
