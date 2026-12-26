import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePart } from '@/features/auth';
import { LIVE_REFRESH_MS } from '@/features/orders';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { livePoll } from '@/lib/realtime/connection';

export const FLOOR_KEY = ['floor'] as const;

export function useFloor() {
  const part = usePart('TABLES');
  return part.only(
    useQuery({
      enabled: part.isOn,
      queryKey: FLOOR_KEY,
      queryFn: async () => unwrap(await api.GET('/v1/floor')),
      refetchInterval: livePoll(LIVE_REFRESH_MS),
    }),
  );
}

/** For the statuses staff set by hand: a cleaned table is ready for the next guests. */
export function useMarkTableReady() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(
        await api.PUT('/v1/floor/tables/{id}/status', {
          params: { path: { id } },
          body: { status: 'FREE' },
        }),
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: FLOOR_KEY }),
  });
}
