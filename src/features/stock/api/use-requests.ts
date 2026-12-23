import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import type { ArrivalInput, AskInput } from '../types';
import { shelfKeys } from './keys';

const useRefreshRequests = () => {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: shelfKeys.requests() });
};

export function useRequests() {
  return useQuery({
    queryKey: shelfKeys.requests(),
    queryFn: async () => unwrap(await api.GET('/v1/shelf/requests')),
  });
}

export function useAskForStock() {
  const onSuccess = useRefreshRequests();
  return useMutation({
    mutationFn: async (body: AskInput) => unwrap(await api.POST('/v1/shelf/requests', { body })),
    onSuccess,
  });
}

export function useCancelRequest() {
  const onSuccess = useRefreshRequests();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.POST('/v1/shelf/requests/{id}/cancel', { params: { path: { id } } })),
    onSuccess,
  });
}

export function useReceiveRequest() {
  const onSuccess = useRefreshRequests();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: ArrivalInput }) =>
      unwrap(await api.POST('/v1/shelf/requests/{id}/receive', { params: { path: { id } }, body })),
    onSuccess,
  });
}
