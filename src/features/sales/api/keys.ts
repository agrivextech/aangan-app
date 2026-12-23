import type { BillQuery } from '../types';

export const salesKeys = {
  all: () => ['sales-bills'] as const,
  list: (query: BillQuery) => ['sales-bills', 'list', query] as const,
  stats: (from: string, to: string) => ['sales-bills', 'stats', from, to] as const,
  one: (id: string) => ['sales-bills', 'one', id] as const,
  payments: (id: string) => ['sales-bills', 'payments', id] as const,
  credits: (id: string) => ['sales-bills', 'credits', id] as const,
};
