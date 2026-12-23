import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

export const ME_QUERY_KEY = ['auth', 'me'] as const;
const ME_STALE_MS = 5 * 60_000;

export function useMe() {
  return useQuery({
    queryKey: ME_QUERY_KEY,
    queryFn: async () => unwrap(await api.GET('/v1/auth/me')),
    staleTime: ME_STALE_MS,
  });
}
