import { useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useProduct } from '@/lib/product/product-state';
import { usePreferences } from '@/lib/storage/preferences';
import { palettes, type Colors } from './colors';

export function useIsNight(): boolean {
  const system = useColorScheme();
  const theme = usePreferences((state) => state.theme);
  return theme === 'system' ? system === 'dark' : theme === 'night';
}

export function useColors(): Colors {
  const time = useIsNight() ? 'night' : 'day';
  const own = useProduct((product) => product.colors);
  return useMemo(() => (own ? { ...palettes[time], ...own[time] } : palettes[time]), [own, time]);
}
