import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import type { ReportRange } from '../lib/range';
import { reportKeys } from './keys';

/** Sales less food cost, losses and expenses. */
export function useProfitReport(range: ReportRange) {
  return useQuery({
    queryKey: reportKeys.report('profit', range),
    queryFn: async () => unwrap(await api.GET('/v1/reports/profit', { params: { query: range } })),
  });
}

/** Each dish's sales against its recipe cost. */
export function useMarginsReport(range: ReportRange) {
  return useQuery({
    queryKey: reportKeys.report('margins', range),
    queryFn: async () => unwrap(await api.GET('/v1/reports/margins', { params: { query: range } })),
  });
}
