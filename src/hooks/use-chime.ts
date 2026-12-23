import { useAudioPlayer } from 'expo-audio';
import { useCallback } from 'react';
import { usePreferences } from '@/lib/storage/preferences';
import chime from '../../assets/sounds/chime.wav';

/** Two short rising notes, unless this phone has its sounds turned off. */
export function useChime(): () => void {
  const player = useAudioPlayer(chime);
  const hasSound = usePreferences((state) => state.hasSound);
  return useCallback(() => {
    if (!hasSound) return;
    // A player stays at the end after playing, so it goes back to the start first.
    void player.seekTo(0).then(() => player.play());
  }, [player, hasSound]);
}
