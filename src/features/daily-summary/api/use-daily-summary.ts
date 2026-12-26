import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePart } from '@/features/auth';
import { api } from '@/lib/api/client';
import type { components } from '@/lib/api/schema';
import { unwrap } from '@/lib/api/unwrap';

export type DailySummary = components['schemas']['SaveDailySummaryDto'];

const KEY = ['daily-summary'] as const;

/** When this person gets the day's figures, if they want them. */
export function useDailySummary() {
  const part = usePart('DAILY_SUMMARY');
  return part.only(
    useQuery({
      enabled: part.isOn,
      queryKey: KEY,
      queryFn: async () => unwrap(await api.GET('/v1/daily-summary')),
    }),
  );
}

export function useSaveDailySummary() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: DailySummary) => unwrap(await api.PUT('/v1/daily-summary', { body })),
    onSuccess: (saved) => queryClient.setQueryData(KEY, saved),
  });
}

/** One now, to see what it looks like. */
export function useSendSummary() {
  return useMutation({
    mutationFn: async () => unwrap(await api.POST('/v1/daily-summary/send')),
  });
}
