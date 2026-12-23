import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

const TEN_MINUTES = 10 * 60_000;

/** The business's Aangan plan, re-read now and then so the till notices a renewal. */
export function usePlan() {
  return useQuery({
    queryKey: ['subscription'],
    queryFn: async () => unwrap(await api.GET('/v1/subscription')),
    staleTime: TEN_MINUTES,
    refetchInterval: TEN_MINUTES,
  });
}
