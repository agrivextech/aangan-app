import { type CartLine, isHeld, type OrderType, partsOf, toLineInput } from '@/features/orders';
import { type PrintableKot, printOfflineKot } from '@/features/printing';
import { enqueue, type SyncItem } from '@/lib/offline/outbox';

export interface OfflineOrder {
  /** The server id of an existing order, or the client id a new one will carry. */
  ref: string;
  type: OrderType;
  /** Body of the order, for one the server has not seen yet. */
  opening?: Record<string, unknown>;
  tableName?: string;
}

/** Saves the order on this till for the outbox, and prints the kitchen slip here and now. */
export async function sendOffline(order: OfflineOrder, lines: CartLine[]): Promise<void> {
  const items = lines.map(toLineInput);
  const steps: SyncItem[] = order.opening
    ? [{ kind: 'order.open', data: { ...order.opening, clientId: order.ref, items } }]
    : [{ kind: 'order.add_items', data: { orderId: order.ref, items } }];
  steps.push({ kind: 'order.fire', data: { orderId: order.ref, printed: true } });
  await enqueue(steps);
  const cooking = lines.filter((line) => !isHeld(line));
  if (cooking.length === 0) return;
  await printOfflineKot({
    number: null,
    orderNumber: null,
    orderType: order.type,
    tables: order.tableName ? [order.tableName] : [],
    partner: null,
    orderNote: null,
    createdAt: new Date().toISOString(),
    items: cooking.flatMap(toKitchenLines),
  });
}

/** As the server prints it: a combo goes to the kitchen as its dishes. */
function toKitchenLines(line: CartLine): PrintableKot['items'] {
  const shared = {
    note: line.note ?? null,
    addons: line.addons.map((a) => (a.quantity > 1 ? `${a.quantity} × ${a.name}` : a.name)),
  };
  const dishes = partsOf(line);
  if (dishes.length === 0) {
    const { name, nameNe = null, quantity } = line;
    return [{ name, nameNe, quantity, ...shared }];
  }
  return dishes.map(({ name, nameNe = null, quantity }) => ({
    name,
    nameNe,
    quantity,
    combo: line.name,
    ...shared,
  }));
}
