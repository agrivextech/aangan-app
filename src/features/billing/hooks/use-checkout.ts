import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { toast } from '@/components/ui/toast-store';
import { useCan } from '@/features/auth';
import type { Order } from '@/features/orders';
import { useQrMethods } from '@/features/qr-payments';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { newClientId } from '@/lib/utils/client-id';
import { useIssueBill, usePrintBill, useTakePayment } from '../api/use-billing-actions';
import { useBillPreview } from '../api/use-billing-data';
import type { Adjustments } from '../lib/adjustments';
import { billableLines } from '../lib/split';
import { splitByQr, type TenderDraft } from '../lib/tenders';
import type { Bill, Buyer, PaymentResult, QrCollection } from '../types';

export interface CheckoutOptions {
  order: Order;
  /** Every issued bill on the order, paid or not. */
  bills: Bill[];
  onPaid: (result: PaymentResult) => void;
  /** Part of the bill is to be paid by QR; the bill is issued by now. */
  onCollect: (collection: QrCollection) => void;
}

/** Before issue the totals are a live preview; after, they are the bill's. */
export function useCheckout({ order, bills, onPaid, onCollect }: CheckoutOptions) {
  const openBill = bills.find((b) => b.paymentStatus !== 'PAID');
  const [adjustments, setAdjustments] = useState<Adjustments>({});
  const [buyer, setBuyer] = useState<Buyer>();
  const [issued, setIssued] = useState<Bill>();
  const bill = openBill ?? issued;
  const preview = useBillPreview(order.id, adjustments, !bill);
  const qrMethods = useQrMethods(useCan()('payment.take')).data;
  const qrMethodIds = (qrMethods ?? []).map((method) => method.paymentMethodId);
  const summary = bill ?? preview.data;
  const issue = { order, bill, adjustments, buyer, onIssued: setIssued };
  const actions = useCheckoutActions({ ...issue, qrMethodIds, onPaid, onCollect });
  return {
    adjustments,
    setAdjustments,
    buyer,
    setBuyer,
    bill,
    billable: billableLines(order, bills),
    previewError: bill ? null : preview.error,
    qrMethodIds,
    summary,
    due: bill ? bill.total - bill.paidAmount : (summary?.total ?? 0),
    hasCustomer: !!(bill?.customerId ?? adjustments.customer),
    ...actions,
  };
}

export type Checkout = ReturnType<typeof useCheckout>;

interface IssueOptions {
  order: Order;
  bill?: Bill;
  adjustments: Adjustments;
  buyer?: Buyer;
  onIssued: (bill: Bill) => void;
}

interface ActionOptions extends IssueOptions, Pick<CheckoutOptions, 'onPaid' | 'onCollect'> {
  qrMethodIds: string[];
}

function useCheckoutActions({ qrMethodIds, onPaid, onCollect, ...options }: ActionOptions) {
  const t = useTranslations('billing');
  const { issueOnce, isIssuing } = useIssueOnce(options);
  const pay = useTakePayment();
  const print = usePrintBill();
  const { onError } = useMutationFeedback();
  const attempt = (task: () => Promise<void>) => void task().catch(onError);
  const take = async (tenders: TenderDraft[]): Promise<PaymentResult> => {
    const bill = await issueOnce();
    if (!tenders.length) return { bill, payments: [] };
    const customerId = bill.customerId ? undefined : options.adjustments.customer?.id;
    return { bill, payments: await pay.mutateAsync({ billId: bill.id, tenders, customerId }) };
  };
  return {
    isBusy: isIssuing || pay.isPending || print.isPending,
    issueAndPrint: () =>
      attempt(async () => {
        const bill = await issueOnce();
        await print.mutateAsync(bill.id);
        toast.success(t('printed', { number: bill.number }));
      }),
    pay: (tenders: TenderDraft[]) =>
      attempt(async () => {
        const { direct, byQr } = splitByQr(tenders, qrMethodIds);
        const result = await take(direct);
        if (byQr.length) onCollect({ ...result, parts: byQr });
        else onPaid(result);
      }),
  };
}

/**
 * A bill issued here is kept, so a payment that fails is retried on the same bill. The
 * client id lives for the whole checkout, so a dropped connection cannot issue two bills.
 */
function useIssueOnce({ order, bill, adjustments, buyer, onIssued }: IssueOptions) {
  const [clientId] = useState(newClientId);
  const issue = useIssueBill();
  const issueOnce = async () => {
    if (bill) return bill;
    const fresh = await issue.mutateAsync({ clientId, orderId: order.id, adjustments, buyer });
    onIssued(fresh);
    return fresh;
  };
  return { issueOnce, isIssuing: issue.isPending };
}
