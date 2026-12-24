import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';
import { spotNow, wifiNow } from '../lib/whereabouts';
import { attendanceKeys } from './use-clock';

export type StaffPhone = components['schemas']['StaffPhoneDto'];
export type PhoneRules = components['schemas']['PhoneClockDto'];
type RulesInput = components['schemas']['SavePhoneClockDto'];

export function usePhoneRules() {
  return useQuery({
    queryKey: attendanceKeys.rules(),
    queryFn: async () => unwrap(await api.GET('/v1/attendance/phone-clock')),
  });
}

export function useStaffPhones(isEnabled: boolean) {
  return useQuery({
    queryKey: attendanceKeys.phones(),
    enabled: isEnabled,
    queryFn: async () => unwrap(await api.GET('/v1/attendance/phones')),
  });
}

function useAttendanceMutation<Input, Result>(mutationFn: (input: Input) => Promise<Result>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.all() }),
  });
}

export const useSaveRules = () =>
  useAttendanceMutation(async (body: RulesInput) =>
    unwrap(await api.PUT('/v1/attendance/phone-clock', { body })),
  );

/** The manager stands in the café and saves where the phone says that is. */
export const useSavePlace = () =>
  useAttendanceMutation(async () => {
    const { latitude, longitude } = await spotNow();
    const body = { latitude, longitude };
    return unwrap(await api.PUT('/v1/attendance/phone-clock/place', { body }));
  });

export const useAddWifi = () =>
  useAttendanceMutation(async () => {
    const wifi = await wifiNow();
    unwrap(await api.POST('/v1/attendance/phone-clock/wifis', { body: wifi }));
    return wifi;
  });

export const useRemoveWifi = () =>
  useAttendanceMutation(async (id: string) =>
    unwrap(await api.DELETE('/v1/attendance/phone-clock/wifis/{id}', { params: { path: { id } } })),
  );

export const useApprovePhone = () =>
  useAttendanceMutation(async (id: string) =>
    unwrap(await api.POST('/v1/attendance/phones/{id}/approve', { params: { path: { id } } })),
  );

export const useRemovePhone = () =>
  useAttendanceMutation(async (id: string) =>
    unwrap(await api.DELETE('/v1/attendance/phones/{id}', { params: { path: { id } } })),
  );
