import { create } from 'zustand';
import type { Locale } from '@/i18n/config';
import { kv } from './kv';

export type ThemeChoice = 'system' | 'day' | 'night';

interface Preferences {
  locale: Locale;
  theme: ThemeChoice;
  /** A chime for new kitchen tickets and food that is ready. */
  hasSound: boolean;
  /** Opens with the fingerprint, face or PIN of this phone. */
  hasLock: boolean;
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
  hasLock: true,
  set: (change) => {
    setState(change);
    const { locale, theme, hasSound, hasLock } = getState();
    void kv.set(KEY, { locale, theme, hasSound, hasLock });
  },
}));

export async function loadPreferences(): Promise<void> {
  const saved = await kv.get<Partial<Preferences>>(KEY).catch(() => undefined);
  if (saved) usePreferences.setState(saved);
}
