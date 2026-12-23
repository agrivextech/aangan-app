import { Badge } from '@/components/ui/badge';
import { percentChange } from '../lib/change';

/** "+12%" against the period before; up is good for sales. */
export function ChangeBadge({ now, before }: { now: number; before: number | undefined }) {
  const change = before === undefined ? null : percentChange(now, before);
  if (change === null) return null;
  if (change === 0) return <Badge label="0%" />;
  return change > 0 ? (
    <Badge tone="success" label={`+${change}%`} />
  ) : (
    <Badge tone="danger" label={`${change}%`} />
  );
}
