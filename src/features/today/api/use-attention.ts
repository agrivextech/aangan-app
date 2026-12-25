import { useQuery } from '@tanstack/react-query';
import { useCan } from '@/features/auth';
import { useStayRequests } from '@/features/hotel';
import { presetRange } from '@/features/reports';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

const KEY = 'attention';

/** Items out of stock or below their reorder level. */
export function useStockAttention() {
  return useQuery({
    queryKey: [KEY, 'stock'],
    queryFn: async () => unwrap(await api.GET('/v1/stats/stock')),
    enabled: useCan()('stock.adjust'),
  });
}

/** Supplier bills not paid yet. */
export function useSupplierAttention() {
  return useQuery({
    queryKey: [KEY, 'suppliers'],
    queryFn: async () => unwrap(await api.GET('/v1/stats/purchases')),
    enabled: useCan()('purchase.manage'),
  });
}

/** Unhappy guests of the last month nobody has followed up. */
export function useFeedbackAttention() {
  const range = presetRange('days30');
  return useQuery({
    queryKey: [KEY, 'feedback', range],
    queryFn: async () =>
      unwrap(await api.GET('/v1/feedback/summary', { params: { query: range } })),
    enabled: useCan()('report.view'),
  });
}

/** What guests staying here asked for on their own page and still wait on. */
export const useStayAttention = (): number =>
  useStayRequests(useCan()('hotel.view')).data?.length ?? 0;
