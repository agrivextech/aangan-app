import { type QueryClient, useMutation, useQueryClient } from '@tanstack/react-query';
import { type CartLine, localOrders, type Order, orderKeys, toLineInput } from '@/features/orders';
import { printKotsHere } from '@/features/printing';
import { FLOOR_KEY } from '@/features/tables';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { isNetworkError } from '@/lib/offline/network-error';
import { isOnline } from '@/lib/offline/use-online';
import { newClientId } from '@/lib/utils/client-id';
import { type OrderTarget, targetType } from '../types';
import { withOfflineLines } from './local-order';
import { type OfflineOrder, sendOffline } from './offline-send';

/** Sent: the server has the order. Queued: it waits on this till for the connection. */
export type SendResult =
  { order: Order; queued?: never; ref?: never } | { queued: true; order?: never; ref: string };

/**
 * Puts the picks on the order (opening it for a new table or counter order) and sends everything waiting
 * to the kitchen. If the send fails after the lines are saved, they show as not sent and
 * the next send picks them up. With no connection the order waits in the outbox instead.
 */
export function useSendOrder(target: OrderTarget) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (lines: CartLine[]): Promise<SendResult> => {
      const clientId = newClientId();
      try {
        if (!isOnline()) throw new TypeError('offline');
        return { order: await sendOnline(queryClient, { target, lines, clientId }) };
      } catch (error) {
        if (!isNetworkError(error)) throw error;
        const offline = offlineOrder(queryClient, target, clientId);
        await sendOffline(offline, lines);
        const local = withOfflineLines(queryClient, offline, lines);
        await localOrders.save(local);
        queryClient.setQueryData(orderKeys.detail(local.id), local);
        return { queued: true, ref: local.id };
      }
    },
    onSettled: async (result) => {
      const fresh = Promise.all([
        queryClient.invalidateQueries({ queryKey: orderKeys.all() }),
        queryClient.invalidateQueries({ queryKey: FLOOR_KEY }),
      ]);
      // An order saved here must not wait for a server that does not answer.
      if (!result?.queued) await fresh;
    },
  });
}

interface Send {
  target: OrderTarget;
  lines: CartLine[];
  clientId: string;
}

async function sendOnline(queryClient: QueryClient, send: Send): Promise<Order> {
  const order = await saveLines(send);
  queryClient.setQueryData(orderKeys.detail(order.id), order);
  const kots = unwrap(
    await api.POST('/v1/orders/{id}/fire', { params: { path: { id: order.id } }, body: {} }),
  );
  printKotsHere(kots);
  return order;
}

async function saveLines({ target, lines, clientId }: Send): Promise<Order> {
  const items = lines.map(toLineInput);
  if ('orderId' in target) {
    if (items.length === 0) {
      return unwrap(await api.GET('/v1/orders/{id}', { params: { path: { id: target.orderId } } }));
    }
    return unwrap(
      await api.POST('/v1/orders/{orderId}/items', {
        params: { path: { orderId: target.orderId } },
        body: { items },
      }),
    );
  }
  return unwrap(await api.POST('/v1/orders', { body: { clientId, ...openingFor(target), items } }));
}

type NewTarget = Exclude<OrderTarget, { orderId: string }>;

function openingFor(target: NewTarget) {
  if ('tableId' in target) return { type: 'DINE_IN' as const, tableIds: [target.tableId] };
  if (target.type === 'TAKEAWAY') return { type: target.type };
  const source = target.details.deliveryPartnerId ? ('PARTNER' as const) : ('POS' as const);
  return { type: target.type, source, ...target.details };
}

/** The same order as the outbox will replay it; the client id lets later steps find it. */
function offlineOrder(
  queryClient: QueryClient,
  target: OrderTarget,
  clientId: string,
): OfflineOrder {
  if ('orderId' in target) {
    const order = queryClient.getQueryData<Order>(orderKeys.detail(target.orderId));
    const tableId = order?.tableIds[0];
    return {
      ref: target.orderId,
      type: order?.type ?? 'DINE_IN',
      tableName: tableId ? tableName(queryClient, tableId) : undefined,
    };
  }
  return {
    ref: clientId,
    type: targetType(target),
    opening: openingFor(target),
    tableName: 'tableId' in target ? tableName(queryClient, target.tableId) : undefined,
  };
}

type Floor = { tables: { id: string; name: string }[] }[];

function tableName(queryClient: QueryClient, tableId: string): string | undefined {
  const floor = queryClient.getQueryData<Floor>(FLOOR_KEY);
  return floor?.flatMap((area) => area.tables).find((t) => t.id === tableId)?.name;
}
