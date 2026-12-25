import type { components } from '@/lib/api/schema';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { newClientId } from '@/lib/utils/client-id';
import { kv } from '@/lib/storage/kv';

export type SyncItem = components['schemas']['SyncItemDto'];

/** A step the phone could not send, kept with what the server said about it. */
export interface FailedItem extends SyncItem {
  message: string;
}

interface Box {
  waiting: SyncItem[];
  failed: FailedItem[];
}

const KEY = 'outbox';
const EMPTY: Box = { waiting: [], failed: [] };
const listeners = new Set<() => void>();
let snapshot: Box = EMPTY;
let flushing: Promise<boolean> | null = null;

async function load(): Promise<Box> {
  snapshot = (await kv.get<Box>(KEY).catch(() => undefined)) ?? EMPTY;
  return snapshot;
}

let lastChange: Promise<void> = Promise.resolve();

/** One change at a time: an order saved while earlier ones finish sending must not be lost. */
function change(edit: (box: Box) => Box): Promise<void> {
  const next = lastChange.then(async () => {
    snapshot = edit(await load());
    await kv.set(KEY, snapshot);
    listeners.forEach((notify) => notify());
  });
  lastChange = next.catch(() => undefined);
  return next;
}

/** Steps go out in the order they were taken: an order before its items and its send. */
export async function enqueue(items: SyncItem[]): Promise<void> {
  await change((box) => ({ ...box, waiting: [...box.waiting, ...items] }));
}

export async function dismissFailed(): Promise<void> {
  await change((box) => ({ ...box, failed: [] }));
}

/**
 * Sends everything waiting as one batch. Each step is safe to resend, so a
 * batch lost on the way is simply sent again. Returns true when anything went out.
 */
export function flushOutbox(): Promise<boolean> {
  flushing ??= send().finally(() => {
    flushing = null;
  });
  return flushing;
}

async function send(): Promise<boolean> {
  const box = await load();
  if (box.waiting.length === 0) return false;
  const items = box.waiting.slice(0, 200);
  const result = unwrap(
    await api.POST('/v1/sync/batches', { body: { clientBatchId: newClientId(), items } }),
  );
  const failed = result.results.flatMap((r) => {
    const item = items[r.index];
    return r.status === 'failed' && item ? [{ ...item, message: r.message ?? r.code ?? '' }] : [];
  });
  await change((latest) => ({
    waiting: latest.waiting.slice(items.length),
    failed: [...latest.failed, ...failed],
  }));
  return true;
}

export const outboxStore = {
  subscribe(notify: () => void) {
    listeners.add(notify);
    if (snapshot === EMPTY) void load().then(() => notify());
    return () => listeners.delete(notify);
  },
  get: () => snapshot,
  empty: () => EMPTY,
};

/** Orders saved by one person must not go out under the next one's name. */
export const emptyOutbox = () => change(() => EMPTY);
