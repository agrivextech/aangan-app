import type { Order } from '@/features/orders';
import type { Area, Table } from '../types';

/** Each table's open orders, so a tile can show what is running on it. */
export function ordersByTable(orders: Order[]): Map<string, Order[]> {
  const byTable = new Map<string, Order[]>();
  for (const order of orders) {
    for (const tableId of order.tableIds) {
      byTable.set(tableId, [...(byTable.get(tableId) ?? []), order]);
    }
  }
  return byTable;
}

/** Active areas and tables only, in the order the back office set. */
export function visibleTables(areas: Area[], areaId: string | null): Table[] {
  return areas
    .filter((area) => area.isActive && (!areaId || area.id === areaId))
    .flatMap((area) => area.tables.filter((table) => table.isActive));
}

export function countByStatus(tables: Table[]): Partial<Record<Table['status'], number>> {
  const counts: Partial<Record<Table['status'], number>> = {};
  for (const table of tables) counts[table.status] = (counts[table.status] ?? 0) + 1;
  return counts;
}

/** "T1" or "T1 + T2" for joined tables; unknown ids are skipped. */
export function tableLabel(areas: Area[], tableIds: string[]): string {
  const names = new Map(areas.flatMap((area) => area.tables.map((t) => [t.id, t.name] as const)));
  return tableIds
    .map((id) => names.get(id))
    .filter(Boolean)
    .join(' + ');
}
