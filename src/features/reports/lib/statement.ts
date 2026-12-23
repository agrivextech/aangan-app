import type { ProfitLoss } from '../types';

export type StatementKey =
  | 'foodSales'
  | 'serviceCharge'
  | 'deliveryCharge'
  | 'returns'
  | 'netSales'
  | 'stockUsed'
  | 'grossProfit'
  | 'waste'
  | 'countLoss'
  | 'partnerCommission'
  | 'expense'
  | 'netProfit';

export interface StatementLine {
  key: StatementKey;
  /** Paisa; what is taken off is negative. */
  amount: number;
  isTotal: boolean;
  /** The expense category, for expense lines. */
  label?: string;
}

const line = (key: StatementKey, amount: number, isTotal = false): StatementLine => ({
  key,
  amount,
  isTotal,
});

/** Money in, then what it cost, then what is left; empty lines are left out. */
export function statementOf(p: ProfitLoss): StatementLine[] {
  const shown = (l: StatementLine) => l.isTotal || l.amount !== 0;
  return [
    line('foodSales', p.foodSales),
    line('serviceCharge', p.serviceCharge),
    line('deliveryCharge', p.deliveryCharge),
    line('returns', -p.returns),
    line('netSales', p.netSales, true),
    line('stockUsed', -p.stockUsed),
    line('grossProfit', p.grossProfit, true),
    line('waste', -p.waste),
    line('countLoss', -p.countLoss),
    line('partnerCommission', -p.partnerCommission),
    ...p.expenses.map((e) => ({ ...line('expense', -e.amount), label: e.name })),
    line('netProfit', p.netProfit, true),
  ].filter(shown);
}
