'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCan } from '@/features/auth';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

const KEY = ['online-status'];
const REFRESH_MS = 60_000;

/** Whether the café's web page is taking orders, for staff who may stop it. */
export function useOnlineStatus() {
  const can = useCan();
  return useQuery({
    queryKey: KEY,
    queryFn: async () => unwrap(await api.GET('/v1/online-settings/status')),
    refetchInterval: REFRESH_MS,
    enabled: can('order.take'),
  });
}

/** Zero minutes starts taking orders again. */
export function usePauseOnline() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (minutes: number) =>
      unwrap(await api.POST('/v1/online-settings/pause', { body: { minutes } })),
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
