import { useQuery } from '@tanstack/react-query';
import { usePart } from '@/features/auth';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { hotelKeys } from './keys';
import { useHotelWrite } from './use-hotel-write';

const at = (id: string) => ({ params: { path: { id } } });

export const useBoard = () =>
  useQuery({
    queryKey: hotelKeys.of('board'),
    queryFn: async () => unwrap(await api.GET('/v1/hotel/board')),
  });

/** Still waiting for an answer; the API sends the latest answered ones along. */
export function useStayRequests(isEnabled = true) {
  const part = usePart('ROOMS');
  return part.only(
    useQuery({
      enabled: part.isOn && isEnabled,
      queryKey: hotelKeys.of('requests'),
      queryFn: async () => unwrap(await api.GET('/v1/hotel/stay-requests')),
      select: (requests) => requests.filter(({ status }) => status === 'OPEN'),
    }),
  );
}

export interface RequestEnd {
  id: string;
  status: 'DONE' | 'REFUSED';
  answer?: string;
}

export const useCloseRequest = () =>
  useHotelWrite(async ({ id, ...body }: RequestEnd) =>
    unwrap(await api.POST('/v1/hotel/stay-requests/{id}/close', { ...at(id), body })),
  );

export const useCheckIn = () =>
  useHotelWrite(async (id: string) =>
    unwrap(await api.POST('/v1/hotel/stays/{id}/check-in', { ...at(id), body: {} })),
  );
