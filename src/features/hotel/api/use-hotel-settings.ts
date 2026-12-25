import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { hotelKeys } from './keys';

const STALE_MS = 5 * 60_000;

/** Whether this branch has rooms to let; most cafés never see the hotel part. */
export function useIsHotel(): boolean {
  const { data } = useQuery({
    queryKey: hotelKeys.of('settings'),
    queryFn: async () => unwrap(await api.GET('/v1/hotel/settings')),
    staleTime: STALE_MS,
  });
  return !!data?.isEnabled;
}
