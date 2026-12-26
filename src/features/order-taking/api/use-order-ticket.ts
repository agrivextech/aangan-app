import { useCan } from '@/features/auth';
import { useRouter } from 'expo-router';
import { useTranslations } from 'use-intl';
import {
  billPath,
  type CartLine,
  cartCount,
  cartTotal,
  HOME_PATHS,
  type Order,
  tableDraft,
  useCartLines,
  useCartStore,
} from '@/features/orders';
import { useMutationFeedback } from '@/hooks/use-mutation-feedback';
import { type OrderTarget, targetChannel, targetType } from '../types';
import { useSendOrder } from './use-send-order';

/** Where the phone goes once the kitchen has the order: to payment, or back for the next guests. */
export type AfterSend = 'pay' | 'home';

function draftFor(target: OrderTarget) {
  if ('orderId' in target) return target.orderId;
  if ('tableId' in target) return tableDraft(target.tableId);
  return `${target.type.toLowerCase()}:new`;
}

interface SendScope {
  target: OrderTarget;
  draft: string;
  order: Order | undefined;
  lines: CartLine[];
}

function useSendAndMove({ target, draft, order, lines }: SendScope) {
  const t = useTranslations('order.ticket');
  const router = useRouter();
  const send = useSendOrder(target);
  const feedback = useMutationFeedback();
  const sendAll = async (after: AfterSend) => {
    const result = await send.mutateAsync(lines).catch((error: unknown) => {
      feedback.onError(error);
      return null;
    });
    if (!result) return;
    feedback.onSuccess(result.queued ? t('savedOffline') : t('sent'));
    useCartStore.getState().clear(draft);
    // Bills need a connection, so an order saved offline always goes back to where it started.
    if (after === 'pay' && result.order) router.replace(billPath(result.order.id));
    else router.dismissTo(HOME_PATHS[targetType(target, order)]);
  };
  return { send: sendAll, isSending: send.isPending };
}

/** Everything the ticket needs: the saved order, the unsent picks, and the send. */
export function useOrderTicket(target: OrderTarget, order: Order | undefined) {
  const draft = draftFor(target);
  const lines = useCartLines(draft);
  const store = useCartStore.getState();
  const can = useCan();
  const isEditable = !order || order.status === 'OPEN';
  const unsentOnOrder = (order?.items ?? []).filter((line) => line.status === 'PENDING');
  const waiting = cartCount(lines) + unsentOnOrder.reduce((sum, line) => sum + line.quantity, 0);
  return {
    order,
    type: targetType(target, order),
    channel: targetChannel(target, order),
    lines,
    waiting,
    total: (order?.subtotal ?? 0) + cartTotal(lines),
    isEditable,
    canAdd: isEditable && can('order.add'),
    canChange: isEditable && can('order.edit'),
    add: (line: Parameters<typeof store.add>[1]) => store.add(draft, line),
    setQuantity: (id: string, quantity: number) => store.setQuantity(draft, id, quantity),
    setCourse: (id: string, course: number) => store.setCourse(draft, id, course),
    setNote: (id: string, note: string) => store.setNote(draft, id, note),
    ...useSendAndMove({ target, draft, order, lines }),
  };
}

export type OrderTicket = ReturnType<typeof useOrderTicket>;
