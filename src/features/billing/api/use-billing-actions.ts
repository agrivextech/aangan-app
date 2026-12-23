import { useMutation, useQueryClient } from '@tanstack/react-query';
import { drawerKeys } from '@/features/drawer';
import { orderKeys } from '@/features/orders';
import { FLOOR_KEY } from '@/features/tables';
import { printTicketHere } from '@/features/printing';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { type Adjustments, previewBody } from '../lib/adjustments';
import { type TenderDraft, toTender } from '../lib/tenders';
import type { Buyer } from '../types';
import { billKeys } from './keys';

export interface IssueInput {
  /** Kept for the whole checkout, so a retry after a dropped connection cannot bill twice. */
  clientId: string;
  orderId: string;
  adjustments: Adjustments;
  buyer?: Buyer;
}

export interface PayInput {
  billId: string;
  tenders: TenderDraft[];
  customerId?: string;
}

/** Billing changes the order, the table, the drawer and the bill list at once. */
export function useRefreshAfterBilling() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: billKeys.all() }),
      queryClient.invalidateQueries({ queryKey: orderKeys.all() }),
      queryClient.invalidateQueries({ queryKey: FLOOR_KEY }),
      queryClient.invalidateQueries({ queryKey: billKeys.deposits() }),
      queryClient.invalidateQueries({ queryKey: drawerKeys.current() }),
    ]);
}

export function useIssueBill() {
  const refresh = useRefreshAfterBilling();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ clientId, orderId, adjustments, buyer }: IssueInput) =>
      unwrap(
        await api.POST('/v1/bills', {
          body: { ...previewBody(adjustments), clientId, orderId, buyer },
        }),
      ),
    // Previews priced what was left before this bill; the next split must not reuse them.
    onSuccess: (_bill, { orderId }) =>
      queryClient.removeQueries({ queryKey: billKeys.previews(orderId) }),
    onSettled: refresh,
  });
}

export function useTakePayment() {
  const refresh = useRefreshAfterBilling();
  return useMutation({
    mutationFn: async ({ billId, tenders, customerId }: PayInput) =>
      unwrap(
        await api.POST('/v1/bills/{id}/payments', {
          params: { path: { id: billId } },
          body: { tenders: tenders.map(toTender), customerId },
        }),
      ),
    onSettled: refresh,
  });
}

export function usePrintBill() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (billId: string) =>
      unwrap(await api.POST('/v1/bills/{id}/print', { params: { path: { id: billId } } })),
    onSuccess: (ticket) => {
      printTicketHere(ticket);
      return queryClient.invalidateQueries({ queryKey: billKeys.all() });
    },
  });
}
