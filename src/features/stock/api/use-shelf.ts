import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import type { CountInput, WasteInput } from '../types';
import { shelfKeys } from './keys';

const STALE_MS = 5 * 60_000;

/** The stores and items to pick from; it never says how much is held. */
export function useShelf() {
  return useQuery({
    queryKey: shelfKeys.shelf(),
    queryFn: async () => unwrap(await api.GET('/v1/shelf')),
    staleTime: STALE_MS,
  });
}

export function useCountSheet(storeId: string) {
  return useQuery({
    queryKey: shelfKeys.sheet(storeId),
    queryFn: async () =>
      unwrap(await api.GET('/v1/shelf/count-sheet', { params: { query: { storeId } } })),
  });
}

export function useSubmitCount() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (body: CountInput) => unwrap(await api.POST('/v1/shelf/counts', { body })),
    onSuccess: () => client.invalidateQueries({ queryKey: shelfKeys.all() }),
  });
}

export function useRecordWaste() {
  return useMutation({
    mutationFn: async (body: WasteInput) => unwrap(await api.POST('/v1/shelf/waste', { body })),
  });
}
