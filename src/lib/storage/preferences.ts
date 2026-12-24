import { create } from 'zustand';
import type { Locale } from '@/i18n/config';
import { kv } from './kv';

export type ThemeChoice = 'system' | 'day' | 'night';

interface Preferences {
  locale: Locale;
  theme: ThemeChoice;
  /** A chime for guests waiting, food that is ready and new kitchen tickets. */
  hasSound: boolean;
  /** Asks for the fingerprint, face or PIN on every return, not only after ending a shift. */
  hasLock: boolean;
  /** Alert topics turned on or off here; one not named keeps its usual setting. */
  alerts: Record<string, boolean>;
}

interface PreferencesState extends Preferences {
  set: (change: Partial<Preferences>) => void;
}

const KEY = 'preferences';

/** Choices that belong to this phone, not to the person's account. */
export const usePreferences = create<PreferencesState>()((setState, getState) => ({
  locale: 'en',
  theme: 'system',
  hasSound: true,
  hasLock: false,
  alerts: {},
  set: (change) => {
    setState(change);
    const { locale, theme, hasSound, hasLock, alerts } = getState();
    void kv.set(KEY, { locale, theme, hasSound, hasLock, alerts });
  },
}));

export async function loadPreferences(): Promise<void> {
  const saved = await kv.get<Partial<Preferences>>(KEY).catch(() => undefined);
  if (saved) usePreferences.setState(saved);
}
