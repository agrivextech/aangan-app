import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { livePoll } from '@/lib/realtime/connection';

const CALLS_REFRESH_MS = 10_000;
export const callKeys = { all: () => ['table-calls'] as const };

/** Guests waiting on someone; pushed by the socket, polled as a backup. */
export function useTableCalls(isEnabled = true) {
  return useQuery({
    queryKey: callKeys.all(),
    queryFn: async () => unwrap(await api.GET('/v1/table-calls')),
    refetchInterval: livePoll(CALLS_REFRESH_MS),
    enabled: isEnabled,
  });
}

export function useResolveCall() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.POST('/v1/table-calls/{id}/done', { params: { path: { id } } })),
    onSettled: () => queryClient.invalidateQueries({ queryKey: callKeys.all() }),
  });
}
