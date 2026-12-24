import { useEffect } from 'react';
import { AppState } from 'react-native';
import { lock, wasAwayLong } from '../lib/lock-state';

/** Coming back after a while asks again. */
export function useRelock(): void {
  useEffect(() => {
    let leftAt: number | null = null;
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'background') leftAt ??= Date.now();
      if (state !== 'active' || leftAt === null) return;
      if (wasAwayLong(leftAt, Date.now())) void lock();
      leftAt = null;
    });
    return () => listener.remove();
  }, []);
}
