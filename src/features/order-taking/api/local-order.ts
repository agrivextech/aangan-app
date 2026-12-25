import type { QueryClient } from '@tanstack/react-query';
import {
  type CartLine,
  courseOf,
  isHeld,
  lineTotal,
  partsOf,
  type Order,
  type OrderLine,
  orderKeys,
} from '@/features/orders';
import type { components } from '@/lib/api/schema';
import type { OfflineOrder } from './offline-send';

type PosMenu = components['schemas']['PosMenuDto'];
type TaxOf = (menuItemId: string) => Pick<OrderLine, 'taxClass' | 'isServiceChargeable'>;

/** Tax class and service charge of each dish, from the menus this till has saved. */
function taxLookup(queryClient: QueryClient): TaxOf {
  const items = new Map(
    queryClient
      .getQueriesData<PosMenu>({ queryKey: ['pos-menu'] })
      .flatMap(([, menu]) => menu?.items ?? [])
      .map((item) => [item.id, item]),
  );
  return (id) => {
    const item = items.get(id);
    return {
      taxClass: item?.taxClass ?? 'STANDARD',
      isServiceChargeable: item?.isServiceChargeable ?? true,
    };
  };
}

const toOrderLine = (line: CartLine, taxOf: TaxOf): OrderLine => ({
  id: line.clientId,
  clientId: line.clientId,
  menuItemId: line.menuItemId,
  variantId: line.variantId ?? null,
  name: line.name,
  nameNe: line.nameNe ?? null,
  unitPrice: line.unitPrice,
  quantity: line.quantity,
  grams: line.grams ?? null,
  lineTotal: lineTotal(line),
  note: line.note ?? null,
  course: courseOf(line),
  stationId: null,
  status: isHeld(line) ? 'HELD' : 'SENT',
  isComplimentary: false,
  ...taxOf(line.menuItemId),
  isFromGuest: false,
  kotId: null,
  cancelledReason: null,
  addons: line.addons,
  parts: partsOf(line).map((part) => ({
    ...part,
    id: `${line.clientId}:${part.name}`,
    status: isHeld(line) ? 'HELD' : 'SENT',
  })),
});

function freshOrder(offline: OfflineOrder): Order {
  const now = new Date();
  const opening = offline.opening ?? {};
  return {
    id: offline.ref,
    clientId: offline.ref,
    number: 0,
    businessDate: new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu' }).format(now),
    type: offline.type,
    source: 'POS',
    status: 'OPEN',
    tableIds: Array.isArray(opening.tableIds) ? (opening.tableIds as string[]) : [],
    customerId: (opening.customerId as string | undefined) ?? null,
    deliveryCharge: Number(opening.deliveryCharge ?? 0),
    openedAt: now.toISOString(),
    subtotal: 0,
    items: [],
  };
}

/**
 * The order with the lines just sent offline, as checkout will bill it. Kept
 * on the till so a reload, which every offline move is, still finds it.
 */
export function withOfflineLines(
  queryClient: QueryClient,
  offline: OfflineOrder,
  lines: CartLine[],
): Order {
  const base =
    queryClient.getQueryData<Order>(orderKeys.detail(offline.ref)) ?? freshOrder(offline);
  const taxOf = taxLookup(queryClient);
  const added = lines.map((line) => toOrderLine(line, taxOf));
  return {
    ...base,
    items: [...base.items, ...added],
    subtotal: base.subtotal + added.reduce((sum, line) => sum + line.lineTotal, 0),
  };
}
