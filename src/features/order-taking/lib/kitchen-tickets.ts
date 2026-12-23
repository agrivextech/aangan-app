import type { OrderLine } from '@/features/orders';

type Dish = Pick<OrderLine, 'id' | 'name' | 'nameNe' | 'quantity' | 'kotId'>;

export interface KitchenTicket {
  kotId: string;
  items: Dish[];
}

/** Lines grouped by the kitchen ticket they went out on, in the order they went. */
export function ticketsOf(lines: OrderLine[]): KitchenTicket[] {
  const groups = new Map<string, Dish[]>();
  // A combo has no ticket of its own; its dishes do.
  for (const line of lines.flatMap((l): Dish[] => (l.parts?.length ? l.parts : [l]))) {
    if (!line.kotId) continue;
    groups.set(line.kotId, [...(groups.get(line.kotId) ?? []), line]);
  }
  return [...groups].map(([kotId, items]) => ({ kotId, items }));
}
