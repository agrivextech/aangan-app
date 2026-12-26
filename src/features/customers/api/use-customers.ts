import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePart } from '@/features/auth';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';

const RESULTS = 8;
const MIN_SEARCH = 2;

export const customerKeys = {
  all: () => ['customers'] as const,
  search: (term: string) => ['customers', 'search', term] as const,
};

/** Name or phone; nothing is fetched until there is enough to narrow it down. */
export function useCustomerSearch(search: string) {
  const term = search.trim();
  const part = usePart('CUSTOMERS');
  return part.only(
    useQuery({
      queryKey: customerKeys.search(term),
      queryFn: async () =>
        unwrap(
          await api.GET('/v1/customers', { params: { query: { search: term, limit: RESULTS } } }),
        ).data,
      enabled: part.isOn && term.length >= MIN_SEARCH,
      placeholderData: keepPreviousData,
    }),
  );
}

export function useQuickCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { name: string; phone?: string }) =>
      unwrap(await api.POST('/v1/customers', { body })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: customerKeys.all() }),
  });
}
