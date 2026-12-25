import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import type { AppModule } from '@/lib/modules';

const TEN_MINUTES = 10 * 60_000;

/** What this branch runs, re-read now and then so a new plan shows without signing in again. */
export function useModules() {
  return useQuery({
    queryKey: ['modules'],
    queryFn: async () => unwrap(await api.GET('/v1/subscription/modules')),
    staleTime: TEN_MINUTES,
    refetchInterval: TEN_MINUTES,
  });
}

export const useRuns = (side: AppModule): boolean => !!useModules().data?.[side];

/** Then the hotel's screens are what people open first, so they get the tabs. */
export function useIsOnlyHotel(): boolean {
  const { data } = useModules();
  return !!data?.hotel && !data.restaurant;
}
