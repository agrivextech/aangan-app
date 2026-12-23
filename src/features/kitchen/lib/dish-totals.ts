import type { Kot } from '../types';

export interface DishTotal {
  name: string;
  nameNe: string | null;
  quantity: number;
}

/** What is still to cook across all tickets, the biggest batch first. */
export function dishTotals(tickets: Kot[]): DishTotal[] {
  const totals = new Map<string, DishTotal>();
  for (const line of tickets.flatMap((kot) => kot.items)) {
    if (line.status !== 'SENT' && line.status !== 'PREPARING') continue;
    const total = totals.get(line.name);
    if (total) total.quantity += line.quantity;
    else totals.set(line.name, { ...pickName(line), quantity: line.quantity });
  }
  return [...totals.values()].sort((a, b) => b.quantity - a.quantity);
}

const pickName = ({ name, nameNe }: Kot['items'][number]) => ({ name, nameNe: nameNe ?? null });
