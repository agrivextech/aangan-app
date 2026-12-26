import { useQuery } from '@tanstack/react-query';
import { usePart } from '@/features/auth';
import { api } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';
import { attendanceKeys } from './use-clock';

export type MyTarget = components['schemas']['IncentiveResultDto'];

/** What this person reached this Nepali month, by the bills so far. */
export function useMyTargets() {
  const part = usePart('STAFF_TARGETS');
  return part.only(
    useQuery({
      enabled: part.isOn,
      queryKey: attendanceKeys.targets(),
      queryFn: async () => unwrap(await api.GET('/v1/incentives/mine')),
    }),
  );
}
