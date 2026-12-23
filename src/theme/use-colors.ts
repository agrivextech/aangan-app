import { useColorScheme } from 'react-native';
import { usePreferences } from '@/lib/storage/preferences';
import { palettes, type Colors } from './colors';

export function useIsNight(): boolean {
  const system = useColorScheme();
  const theme = usePreferences((state) => state.theme);
  return theme === 'system' ? system === 'dark' : theme === 'night';
}

export function useColors(): Colors {
  return useIsNight() ? palettes.night : palettes.day;
}
