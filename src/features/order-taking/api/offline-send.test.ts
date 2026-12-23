import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CartLine } from '@/features/orders';

const enqueue = vi.fn();
const printOfflineKot = vi.fn();
vi.mock('@/lib/offline/outbox', () => ({ enqueue: (...a: unknown[]) => enqueue(...a) }));
vi.mock('@/features/printing', () => ({
  printOfflineKot: (...a: unknown[]) => printOfflineKot(...a),
}));

const { sendOffline } = await import('./offline-send');

const line: CartLine = {
  clientId: 'l1',
  menuItemId: 'm1',
  name: 'Momo',
  unitPrice: 25000,
  addons: [{ addonId: 'a1', name: 'Achar', price: 0, quantity: 2 }],
  quantity: 2,
};

describe('sendOffline', () => {
  beforeEach(() => vi.clearAllMocks());

  it('opens a new order by its client id, fires it as printed, and prints the slip', async () => {
    await sendOffline(
      {
        ref: 'c1',
        type: 'DINE_IN',
        opening: { type: 'DINE_IN', tableIds: ['t1'] },
        tableName: 'T1',
      },
      [line],
    );
    const steps = enqueue.mock.calls[0]?.[0] as { kind: string; data: Record<string, unknown> }[];
    expect(steps.map((s) => s.kind)).toEqual(['order.open', 'order.fire']);
    expect(steps[0]?.data).toMatchObject({ clientId: 'c1', tableIds: ['t1'] });
    expect(steps[1]?.data).toEqual({ orderId: 'c1', printed: true });
    expect(printOfflineKot).toHaveBeenCalledWith(
      expect.objectContaining({
        number: null,
        tables: ['T1'],
        items: [expect.objectContaining({ name: 'Momo', addons: ['2 × Achar'] })],
      }),
    );
  });

  it('adds to an order the server already has', async () => {
    await sendOffline({ ref: 'o1', type: 'TAKEAWAY' }, [line]);
    const steps = enqueue.mock.calls[0]?.[0] as { kind: string; data: Record<string, unknown> }[];
    expect(steps[0]).toMatchObject({ kind: 'order.add_items', data: { orderId: 'o1' } });
  });
});

describe('the offline kitchen slip', () => {
  beforeEach(() => vi.clearAllMocks());

  it('prints a combo as its dishes', async () => {
    const lunch = { ...line, name: 'Lunch', parts: [{ name: 'Momo', quantity: 3 }] };
    await sendOffline({ ref: 'o1', type: 'TAKEAWAY' }, [lunch]);
    expect(printOfflineKot).toHaveBeenCalledWith(
      expect.objectContaining({
        items: [expect.objectContaining({ name: 'Momo', quantity: 6, combo: 'Lunch' })],
      }),
    );
  });

  it('leaves a held course off the slip', async () => {
    await sendOffline({ ref: 'o1', type: 'DINE_IN' }, [{ ...line, course: 2 }]);
    expect(enqueue).toHaveBeenCalled();
    expect(printOfflineKot).not.toHaveBeenCalled();
  });
});
