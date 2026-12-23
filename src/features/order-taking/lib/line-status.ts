import type { BadgeTone } from '@/components/ui/badge';
import type { OrderLine } from '@/features/orders';

export const LINE_TONES: Record<OrderLine['status'], BadgeTone> = {
  PENDING: 'warning',
  HELD: 'neutral',
  SENT: 'brand',
  PREPARING: 'warning',
  READY: 'success',
  SERVED: 'neutral',
  CANCELLED: 'danger',
};

const STARTED: OrderLine['status'][] = ['PREPARING', 'READY', 'SERVED'];

/** Work the kitchen has begun, taken as cooked until someone says otherwise. */
export const isStarted = (line: OrderLine) => STARTED.includes(line.status);

/** Lines the kitchen has not seen can go without a reason. */
export const isUnsent = (line: OrderLine) => line.status === 'PENDING' || line.status === 'HELD';
