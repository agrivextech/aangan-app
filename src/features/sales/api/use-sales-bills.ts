import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { type PrintedTicket, printTicketHere } from '@/features/printing';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import type { BillQuery, CreditNoteInput, RefundInput } from '../types';
import { salesKeys } from './keys';

const byId = (id: string) => ({ params: { path: { id } } });

const PAGE_SIZE = 30;

/** Bills in the chosen dates, newest first, a page at a time. */
export function useSalesBills(query: BillQuery) {
  return useInfiniteQuery({
    queryKey: salesKeys.list(query),
    queryFn: async ({ pageParam }) =>
      unwrap(
        await api.GET('/v1/bills', {
          params: { query: { ...query, page: pageParam, limit: PAGE_SIZE } },
        }),
      ),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) =>
      meta.page * meta.limit < meta.total ? meta.page + 1 : undefined,
    placeholderData: keepPreviousData,
  });
}

export function useBillStats(from: string, to: string) {
  return useQuery({
    queryKey: salesKeys.stats(from, to),
    queryFn: async () =>
      unwrap(await api.GET('/v1/stats/bills', { params: { query: { from, to } } })),
  });
}

export function useSalesBill(id: string) {
  return useQuery({
    queryKey: salesKeys.one(id),
    queryFn: async () => unwrap(await api.GET('/v1/bills/{id}', byId(id))),
  });
}

export function useBillPayments(id: string, isAllowed: boolean) {
  return useQuery({
    queryKey: salesKeys.payments(id),
    queryFn: async () => unwrap(await api.GET('/v1/bills/{id}/payments', byId(id))),
    enabled: isAllowed,
  });
}

export function useCreditNotes(id: string) {
  return useQuery({
    queryKey: salesKeys.credits(id),
    queryFn: async () => unwrap(await api.GET('/v1/bills/{id}/credit-notes', byId(id))),
  });
}

function useRefreshBills() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: salesKeys.all() });
}

/** Logs a print and queues it for the bill printer; a second print is marked as a copy. */
export function useReprint() {
  const onSuccess = useRefreshBills();
  return useMutation({
    mutationFn: async (id: string) => unwrap(await api.POST('/v1/bills/{id}/print', byId(id))),
    onSuccess: (ticket: PrintedTicket) => {
      printTicketHere(ticket);
      return onSuccess();
    },
  });
}

/** The buyer gets a credit note like an invoice; copies after the first need bill.reprint. */
export function usePrintCreditNote() {
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await api.POST('/v1/credit-notes/{id}/print', byId(id))),
    onSuccess: printTicketHere,
  });
}

export function useIssueCreditNote() {
  const onSuccess = useRefreshBills();
  return useMutation({
    mutationFn: async ({ id, body }: { id: string; body: CreditNoteInput }) =>
      unwrap(await api.POST('/v1/bills/{id}/credit-notes', { ...byId(id), body })),
    onSuccess,
  });
}

export function useRefund() {
  const onSuccess = useRefreshBills();
  return useMutation({
    mutationFn: async ({ noteId, body }: { noteId: string; body: RefundInput }) =>
      unwrap(
        await api.POST('/v1/credit-notes/{id}/refunds', {
          params: { path: { id: noteId } },
          body,
        }),
      ),
    onSuccess,
  });
}
