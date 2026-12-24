import { beforeEach, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api/api-error';
import { punch } from './punch';

const { post, store, lock } = vi.hoisted(() => ({
  post: vi.fn(),
  store: new Map<string, string>(),
  lock: { has: true, confirms: true },
}));

vi.mock('react-native', () => ({
  Platform: { OS: 'android', constants: { Brand: 'vivo', Model: 'Y16' } },
}));
vi.mock('@/lib/api/client', () => ({ api: { POST: post } }));
vi.mock('@/lib/api/unwrap', () => ({
  unwrap: (answer: unknown) => {
    if (answer instanceof Error) throw answer;
    return answer;
  },
}));
vi.mock('@/lib/storage/secret', () => ({
  secret: {
    get: async (key: string) => store.get(key) ?? null,
    set: async (key: string, value: string) => void store.set(key, value),
    del: async (key: string) => void store.delete(key),
  },
}));
let made = 0;
vi.mock('@/lib/utils/client-id', () => ({ newClientId: () => `phone-${++made}` }));
vi.mock('@/features/auth', () => ({
  hasPhoneLock: async () => lock.has,
  confirmOwner: async () => lock.confirms,
}));
vi.mock('./whereabouts', () => ({ whereabouts: async () => ({ latitude: 27.7 }) }));

const PHONE = '/v1/attendance/clock/phone';
const PUNCH = '/v1/attendance/clock/phone-punch';
const refusal = (code: string) => new ApiError(403, { code });
const calls = () => post.mock.calls.map(([path, { body }]) => [path, body.key ?? body.phoneId]);
const ask = (userId = 'sita') => punch({ userId, prompt: 'Clock in' });

beforeEach(() => {
  post.mockReset();
  store.clear();
  Object.assign(lock, { has: true, confirms: true });
  made = 0;
});

it('introduces the phone once and then uses its key', async () => {
  post.mockResolvedValueOnce({ key: 'k1' }).mockResolvedValue({ isIn: true });
  await ask();
  await ask();
  expect(calls()).toEqual([
    [PHONE, 'phone-1'],
    [PUNCH, 'k1'],
    [PUNCH, 'k1'],
  ]);
});

it('says it is the same phone when a second person uses it', async () => {
  post.mockResolvedValue({ key: 'k', isIn: true });
  await ask('sita');
  await ask('hari');
  expect(calls().filter(([path]) => path === PHONE)).toEqual([
    [PHONE, 'phone-1'],
    [PHONE, 'phone-1'],
  ]);
});

it('starts over once when a manager removed the phone', async () => {
  store.set('attendance-key.sita', 'old');
  post
    .mockResolvedValueOnce(refusal('PHONE_UNKNOWN'))
    .mockResolvedValueOnce({ key: 'new' })
    .mockResolvedValueOnce({ isIn: true });
  expect(await ask()).toEqual({ isIn: true });
  expect(store.get('attendance-key.sita')).toBe('new');
});

it('keeps the key when the answer is only about the place', async () => {
  store.set('attendance-key.sita', 'k1');
  post.mockResolvedValue(refusal('PUNCH_TOO_FAR'));
  await expect(ask()).rejects.toMatchObject({ code: 'PUNCH_TOO_FAR' });
  expect(post).toHaveBeenCalledTimes(1);
  expect(store.get('attendance-key.sita')).toBe('k1');
});

it('sends nothing without the fingerprint', async () => {
  lock.confirms = false;
  expect(await ask()).toBeNull();
  lock.has = false;
  await expect(ask()).rejects.toMatchObject({ code: 'PHONE_LOCK_NEEDED' });
  expect(post).not.toHaveBeenCalled();
});
