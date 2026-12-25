import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';
import { addDays, kathmanduToday } from '@/lib/format/kathmandu-time';
import { punch } from '../lib/punch';

export type Clock = components['schemas']['ClockDto'];
export type AttendanceDay = components['schemas']['AttendanceDayDto'];

export const attendanceKeys = {
  all: () => ['attendance'] as const,
  clock: () => ['attendance', 'clock'] as const,
  mine: () => ['attendance', 'mine'] as const,
  team: () => ['attendance', 'team'] as const,
  rules: () => ['attendance', 'rules'] as const,
  phones: () => ['attendance', 'phones'] as const,
  targets: () => ['attendance', 'targets'] as const,
};

const RECENT_DAYS = 14;

export function useClock() {
  return useQuery({
    queryKey: attendanceKeys.clock(),
    queryFn: async () => unwrap(await api.GET('/v1/attendance/clock')),
  });
}

export function useMyDays() {
  return useQuery({
    queryKey: attendanceKeys.mine(),
    queryFn: async () => {
      const to = kathmanduToday();
      const query = { from: addDays(to, 1 - RECENT_DAYS), to };
      return unwrap(await api.GET('/v1/attendance/clock/days', { params: { query } }));
    },
  });
}

/** Everyone at this branch on the working day going on now. */
export function useTeamToday(isEnabled: boolean) {
  return useQuery({
    queryKey: attendanceKeys.team(),
    enabled: isEnabled,
    queryFn: async () => unwrap(await api.GET('/v1/attendance/sheet')),
  });
}

export function usePunch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: punch,
    // A refusal can mean this phone now waits for a manager, so that reads the state again too.
    onSettled: () => queryClient.invalidateQueries({ queryKey: attendanceKeys.all() }),
  });
}
