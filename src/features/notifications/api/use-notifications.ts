import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { livePoll } from '@/lib/realtime/connection';

const COUNT_REFRESH_MS = 60_000;
const LIST_SIZE = 20;

export const notificationKeys = {
  all: () => ['notifications'] as const,
  count: () => ['notifications', 'count'] as const,
  list: () => ['notifications', 'list'] as const,
};

/** How many alerts this person has not read yet, pushed by the socket. */
export function useUnreadCount() {
  return useQuery({
    queryKey: notificationKeys.count(),
    queryFn: async () => unwrap(await api.GET('/v1/notifications/unread-count')),
    refetchInterval: livePoll(COUNT_REFRESH_MS),
    select: (data) => data.unread,
  });
}

/** The latest alerts, newest first. Loaded only while the list is open. */
export function useNotifications(isOpen: boolean) {
  return useQuery({
    queryKey: notificationKeys.list(),
    queryFn: async () =>
      unwrap(await api.GET('/v1/notifications', { params: { query: { limit: LIST_SIZE } } })),
    enabled: isOpen,
    select: (page) => page.data,
  });
}

/** Marks one alert read, or all of them when no id is given. */
export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id?: string) =>
      unwrap(
        id
          ? await api.POST('/v1/notifications/{id}/read', { params: { path: { id } } })
          : await api.POST('/v1/notifications/read-all'),
      ),
    onSuccess: (data) => {
      queryClient.setQueryData(notificationKeys.count(), data);
      void queryClient.invalidateQueries({ queryKey: notificationKeys.list() });
    },
  });
}
