import { useQuery } from '@tanstack/react-query';
import { useCallback } from 'react';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { hasPart, type AppModule, type ModuleCode } from '@/lib/modules';

export const MODULES_KEY = ['modules'] as const;
const ONE_MINUTE = 60_000;
const TEN_MINUTES = 10 * ONE_MINUTE;

/** What this branch runs, re-read now and then so a new plan shows without signing in again. */
export function useModules() {
  return useQuery({
    queryKey: MODULES_KEY,
    queryFn: async () => unwrap(await api.GET('/v1/subscription/modules')),
    staleTime: ONE_MINUTE,
    refetchInterval: TEN_MINUTES,
  });
}

export const useRuns = (side: AppModule): boolean => !!useModules().data?.[side];

/** Whether this branch uses a part of Aangan. */
export function useHasPart(): (code: ModuleCode) => boolean {
  const { data } = useModules();
  return useCallback((code) => hasPart(data, code), [data]);
}

/** For what a part fetches: `only` drops what was saved on this device before the part went off. */
export function usePart(code: ModuleCode) {
  const isOn = useHasPart()(code);
  const only = <T extends { data: unknown }>(query: T): T =>
    isOn ? query : { ...query, data: undefined };
  return { isOn, only };
}

/** Then the hotel's screens are what people open first, so they get the tabs. */
export function useIsOnlyHotel(): boolean {
  const { data } = useModules();
  return !!data?.hotel && !data.restaurant;
}
