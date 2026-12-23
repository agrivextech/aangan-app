import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isApiError } from '@/lib/api/api-error';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import type { components } from '@/lib/api/schema';
import { drawerKeys } from './keys';

type Schemas = components['schemas'];

const NO_DRAWER = 'NO_OPEN_SESSION';

/** This till's open drawer, or null when none is open: a normal state, not an error. */
export function useCurrentDrawer() {
  return useQuery({
    queryKey: drawerKeys.current(),
    queryFn: async () => {
      try {
        return unwrap(await api.GET('/v1/cash-sessions/current'));
      } catch (error) {
        if (isApiError(error) && error.code === NO_DRAWER) return null;
        throw error;
      }
    },
  });
}

/** Any drawer change moves the expected cash, so the whole drawer refetches. */
function useRefreshDrawer() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: drawerKeys.all() });
}

export function useOpenDrawer() {
  const onSuccess = useRefreshDrawer();
  return useMutation({
    mutationFn: async (body: Schemas['OpenSessionDto']) =>
      unwrap(await api.POST('/v1/cash-sessions', { body })),
    onSuccess,
  });
}

export function useMoveCash() {
  const onSuccess = useRefreshDrawer();
  return useMutation({
    mutationFn: async (body: Schemas['CashMovementDto']) =>
      unwrap(await api.POST('/v1/cash-sessions/current/movements', { body })),
    onSuccess,
  });
}

export function useCloseDrawer() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: Schemas['CloseSessionDto'] }) =>
      unwrap(await api.POST('/v1/cash-sessions/{id}/close', { params: { path: { id } }, body })),
    // The closed drawer is no longer current; the screen shows the result from the response.
    onSuccess: () => client.setQueryData(drawerKeys.current(), null),
  });
}
