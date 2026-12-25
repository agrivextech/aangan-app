import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { fileUrl } from '@/lib/api/config';
import { unwrap } from '@/lib/api/unwrap';

/** Where an uploaded photo can be shown from; a photo never changes, so this never goes stale. */
export function usePhotoUrl(id: string) {
  return useQuery({
    queryKey: ['files', id],
    queryFn: async () => unwrap(await api.GET('/v1/files/{id}', { params: { path: { id } } })),
    select: (file) => fileUrl(file.url),
    staleTime: Infinity,
  });
}
