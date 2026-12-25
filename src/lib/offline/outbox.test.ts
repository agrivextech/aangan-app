import { beforeEach, describe, expect, it, vi } from 'vitest';

const store = new Map<string, unknown>();
const post = vi.fn();
vi.mock('@/lib/storage/kv', () => ({
  kv: {
    get: async (k: string) => store.get(k),
    set: async (k: string, v: unknown) => void store.set(k, v),
  },
}));
vi.mock('@/lib/api/client', () => ({ api: { POST: (...a: unknown[]) => post(...a) } }));

const { enqueue, flushOutbox, outboxStore } = await import('./outbox');

const reply = (results: object[]) => ({
  data: { batchId: 'b', status: 'PROCESSED', results },
  response: { ok: true, status: 200 },
});

describe('outbox', () => {
  beforeEach(() => {
    store.clear();
    post.mockReset();
  });

  it('sends waiting steps in order and keeps the ones the server refused', async () => {
    await enqueue([
      { kind: 'order.open', data: { clientId: 'c1' } },
      { kind: 'order.fire', data: { orderId: 'c1' } },
    ]);
    post.mockResolvedValue(
      reply([
        { index: 0, kind: 'order.open', status: 'ok' },
        { index: 1, kind: 'order.fire', status: 'failed', message: 'Order is closed' },
      ]),
    );
    expect(await flushOutbox()).toBe(true);
    const sent = post.mock.calls[0]?.[1] as { body: { items: { kind: string }[] } };
    expect(sent.body.items.map((i) => i.kind)).toEqual(['order.open', 'order.fire']);
    expect(outboxStore.get().waiting).toEqual([]);
    expect(outboxStore.get().failed).toEqual([
      { kind: 'order.fire', data: { orderId: 'c1' }, message: 'Order is closed' },
    ]);
  });

  it('keeps everything when the batch never reaches the server', async () => {
    await enqueue([{ kind: 'order.fire', data: { orderId: 'c2' } }]);
    post.mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(flushOutbox()).rejects.toThrow(TypeError);
    expect(outboxStore.get().waiting).toHaveLength(1);
  });
});

describe('outbox while sending', () => {
  beforeEach(() => store.clear());

  it('keeps an order saved at the moment earlier ones finish sending', async () => {
    await enqueue([{ kind: 'order.open', data: { clientId: 'c3' } }]);
    post.mockResolvedValue(reply([{ index: 0, kind: 'order.open', status: 'failed' }]));
    const flush = flushOutbox();
    const saves: Promise<void>[] = [];
    for (let turn = 0; turn < 12; turn++) {
      saves.push(enqueue([{ kind: 'order.open', data: { clientId: `late-${turn}` } }]));
      await Promise.resolve();
    }
    await Promise.all([flush, ...saves]);
    expect(outboxStore.get().waiting).toHaveLength(12);
    expect(outboxStore.get().failed).toHaveLength(1);
  });
});
