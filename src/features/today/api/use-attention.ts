import { useQuery } from '@tanstack/react-query';
import { useCan, usePart } from '@/features/auth';
import { useStayRequests } from '@/features/hotel';
import { presetRange } from '@/features/reports';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

const KEY = 'attention';

/** Items out of stock or below their reorder level. */
export function useStockAttention() {
  const can = useCan();
  const part = usePart('STOCK');
  return part.only(
    useQuery({
      enabled: part.isOn && can('stock.adjust'),
      queryKey: [KEY, 'stock'],
      queryFn: async () => unwrap(await api.GET('/v1/stats/stock')),
    }),
  );
}

/** Supplier bills not paid yet. */
export function useSupplierAttention() {
  const can = useCan();
  const part = usePart('PURCHASES');
  return part.only(
    useQuery({
      enabled: part.isOn && can('purchase.manage'),
      queryKey: [KEY, 'suppliers'],
      queryFn: async () => unwrap(await api.GET('/v1/stats/purchases')),
    }),
  );
}

/** Unhappy guests of the last month nobody has followed up. */
export function useFeedbackAttention() {
  const range = presetRange('days30');
  const can = useCan();
  const part = usePart('FEEDBACK');
  return part.only(
    useQuery({
      enabled: part.isOn && can('report.view'),
      queryKey: [KEY, 'feedback', range],
      queryFn: async () =>
        unwrap(await api.GET('/v1/feedback/summary', { params: { query: range } })),
    }),
  );
}

/** What guests staying here asked for on their own page and still wait on. */
export function useStayAttention(): number {
  const { isOn } = usePart('FRONT_DESK');
  const canSee = useCan()('hotel.view');
  return useStayRequests(isOn && canSee).data?.length ?? 0;
}
