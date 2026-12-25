import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import type { NewLostItem, NewRepair, RoomCondition } from '../types';
import { hotelKeys } from './keys';
import { useHotelWrite } from './use-hotel-write';

/** More open repairs than this belong on the back office's list. */
const PAGE_SIZE = 100;

const at = (id: string) => ({ params: { path: { id } } });

export const useCleaning = () =>
  useQuery({
    queryKey: hotelKeys.of('cleaning'),
    queryFn: async () => unwrap(await api.GET('/v1/hotel/housekeeping')),
  });

export const useSetCondition = () =>
  useHotelWrite(async ({ id, condition }: { id: string; condition: RoomCondition }) =>
    unwrap(await api.POST('/v1/hotel/housekeeping/rooms/{id}', { ...at(id), body: { condition } })),
  );

export const useOpenRepairs = () =>
  useQuery({
    queryKey: hotelKeys.of('repairs'),
    queryFn: async () =>
      unwrap(
        await api.GET('/v1/hotel/repairs', {
          params: { query: { limit: PAGE_SIZE, view: 'OPEN' } },
        }),
      ).data,
  });

export const useReportRepair = () =>
  useHotelWrite(async (body: NewRepair) => unwrap(await api.POST('/v1/hotel/repairs', { body })));

export const useStartRepair = () =>
  useHotelWrite(async (id: string) =>
    unwrap(await api.PATCH('/v1/hotel/repairs/{id}', { ...at(id), body: { status: 'DOING' } })),
  );

export const useFinishRepair = () =>
  useHotelWrite(async ({ id, note }: { id: string; note?: string }) =>
    unwrap(
      await api.POST('/v1/hotel/repairs/{id}/close', { ...at(id), body: { status: 'DONE', note } }),
    ),
  );

export const useAddLostItem = () =>
  useHotelWrite(async (body: NewLostItem) =>
    unwrap(await api.POST('/v1/hotel/lost-items', { body })),
  );
