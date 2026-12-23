import { tableLabel } from '../lib/floor';
import { useFloor } from './use-floor';

/** Table names for an order header; empty until the floor has loaded. */
export function useTableLabel(tableIds: string[]): string {
  const { data } = useFloor();
  return data ? tableLabel(data, tableIds) : '';
}
