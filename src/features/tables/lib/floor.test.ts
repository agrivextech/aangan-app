import type { Order } from '@/features/orders';
import type { Area } from '../types';
import { countByStatus, ordersByTable, tableLabel, visibleTables } from './floor';

const table = (id: string, status = 'FREE', isActive = true) =>
  ({ id, status, isActive }) as Area['tables'][number];

describe('floor helpers', () => {
  it('puts a merged order on each of its tables', () => {
    const orders = [
      { id: 'o1', tableIds: ['t1', 't2'] },
      { id: 'o2', tableIds: ['t1'] },
    ] as Order[];
    const byTable = ordersByTable(orders);
    expect(byTable.get('t1')?.map((order) => order.id)).toEqual(['o1', 'o2']);
    expect(byTable.get('t2')?.map((order) => order.id)).toEqual(['o1']);
  });

  it('shows active tables of active areas, optionally one area', () => {
    const areas = [
      { id: 'a1', isActive: true, tables: [table('t1'), table('t2', 'FREE', false)] },
      { id: 'a2', isActive: false, tables: [table('t3')] },
      { id: 'a3', isActive: true, tables: [table('t4', 'OCCUPIED')] },
    ] as Area[];
    expect(visibleTables(areas, null).map((t) => t.id)).toEqual(['t1', 't4']);
    expect(visibleTables(areas, 'a3').map((t) => t.id)).toEqual(['t4']);
    expect(countByStatus(visibleTables(areas, null))).toEqual({ FREE: 1, OCCUPIED: 1 });
  });
});

describe('tableLabel', () => {
  it('joins table names in the order given', () => {
    const areas = [
      {
        id: 'a',
        tables: [
          { id: 't1', name: 'T1' },
          { id: 't2', name: 'T2' },
        ],
      },
    ] as unknown as Area[];
    expect(tableLabel(areas, ['t2', 't1', 'gone'])).toBe('T2 + T1');
  });
});
