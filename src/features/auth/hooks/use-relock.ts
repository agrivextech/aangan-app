import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import type { components } from '@/lib/api/schema';
import { ME_QUERY_KEY } from '../api/use-me';
import { lock, wasAwayLong } from '../lib/lock-state';

type Me = components['schemas']['MeDto'];

/** Coming back after a while asks again. */
export function useRelock(): void {
  const client = useQueryClient();
  useEffect(() => {
    let leftAt: number | null = null;
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'background') leftAt ??= Date.now();
      if (state !== 'active' || leftAt === null) return;
      const me = client.getQueryData<Me>(ME_QUERY_KEY);
      if (wasAwayLong(leftAt, Date.now(), me?.phoneLockMinutes)) void lock();
      leftAt = null;
    });
    return () => listener.remove();
  }, [client]);
}
