import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { publicApi } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

const KEY = ['service-status'];
const USUAL_MS = 60_000;
const WHILE_SHUT_MS = 15_000;

/** What Aangan says of itself: whether it is being worked on, and the oldest app it takes. */
export function useServiceStatus() {
  return useQuery({
    queryKey: KEY,
    queryFn: async () => unwrap(await publicApi.GET('/v1/service-status')),
    refetchInterval: ({ state }) => (state.data?.maintenance ? WHILE_SHUT_MS : USUAL_MS),
  });
}

/** Null once the work is over, and then every screen reads afresh. */
export function useMaintenance() {
  const queryClient = useQueryClient();
  const maintenance = useServiceStatus().data?.maintenance ?? null;
  const isShut = maintenance !== null;
  const wasShut = useRef(isShut);
  useEffect(() => {
    if (wasShut.current && !isShut) void queryClient.invalidateQueries();
    wasShut.current = isShut;
  }, [isShut, queryClient]);
  return maintenance;
}
