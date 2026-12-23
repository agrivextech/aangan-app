import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import type { components } from '@/lib/api/schema';
import { drawerKeys } from './keys';

const STALE_MS = 5 * 60_000;

export function useExpenseCategories(isEnabled: boolean) {
  return useQuery({
    queryKey: drawerKeys.categories(),
    queryFn: async () => unwrap(await api.GET('/v1/expense-categories')),
    staleTime: STALE_MS,
    enabled: isEnabled,
  });
}

/** The branch's cash method; an expense paid from the drawer is filed under it. */
export function useCashMethod() {
  return useQuery({
    queryKey: drawerKeys.cashMethod(),
    queryFn: async () =>
      unwrap(await api.GET('/v1/payment-methods')).find((method) => method.type === 'CASH') ?? null,
    staleTime: STALE_MS,
  });
}

export function usePayExpense() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (body: components['schemas']['CreateExpenseDto']) =>
      unwrap(await api.POST('/v1/expenses', { body })),
    onSuccess: () => client.invalidateQueries({ queryKey: drawerKeys.current() }),
  });
}
