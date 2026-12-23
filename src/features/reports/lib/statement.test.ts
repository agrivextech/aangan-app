import { describe, expect, it } from 'vitest';
import type { ProfitLoss } from '../types';
import { statementOf } from './statement';

const report: ProfitLoss = {
  from: '2026-12-01',
  to: '2026-12-19',
  foodSales: 105000,
  serviceCharge: 0,
  deliveryCharge: 0,
  returns: 5000,
  netSales: 100000,
  stockUsed: 30000,
  grossProfit: 70000,
  grossMarginBp: 7000,
  waste: 2000,
  countLoss: 0,
  partnerCommission: 0,
  expenses: [{ categoryId: 'gas', name: 'Cooking gas', amount: 10000 }],
  expenseTotal: 10000,
  netProfit: 58000,
  netMarginBp: 5800,
  uncostedSales: 0,
};

describe('statementOf', () => {
  it('takes costs off as negatives and skips empty lines', () => {
    expect(statementOf(report).map((l) => [l.label ?? l.key, l.amount, l.isTotal])).toEqual([
      ['foodSales', 105000, false],
      ['returns', -5000, false],
      ['netSales', 100000, true],
      ['stockUsed', -30000, false],
      ['grossProfit', 70000, true],
      ['waste', -2000, false],
      ['Cooking gas', -10000, false],
      ['netProfit', 58000, true],
    ]);
  });

  it('keeps the totals when there was nothing', () => {
    const empty = { ...report, foodSales: 0, returns: 0, netSales: 0, stockUsed: 0 };
    const lines = statementOf({ ...empty, grossProfit: 0, waste: 0, expenses: [], netProfit: 0 });
    expect(lines.map((l) => l.key)).toEqual(['netSales', 'grossProfit', 'netProfit']);
  });
});
