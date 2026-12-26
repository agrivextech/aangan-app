import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';

export type Announcement = components['schemas']['AnnouncementDto'];

const KEY = ['announcements'];
const FIVE_MINUTES = 5 * 60_000;

export function useAnnouncements() {
  return useQuery({
    queryKey: KEY,
    queryFn: async () => unwrap(await api.GET('/v1/announcements')),
    staleTime: FIVE_MINUTES,
    refetchInterval: FIVE_MINUTES,
  });
}

/** Gone from this screen at once; it comes back if the server did not hear of it. */
export function usePutAway() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.POST('/v1/announcements/{id}/read', { params: { path: { id } } })),
    onMutate: (id) =>
      queryClient.setQueryData<Announcement[]>(KEY, (list) =>
        list?.filter((announcement) => announcement.id !== id),
      ),
    onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
}
