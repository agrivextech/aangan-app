import { beforeEach, expect, it, vi } from 'vitest';
import { readDeviceTokens, saveDeviceToken } from './device-tokens';

const saved = vi.hoisted(() => new Map<string, string>());
vi.mock('@/lib/storage/secret', () => ({
  secret: {
    get: async (key: string) => saved.get(key) ?? null,
    set: async (key: string, value: string) => void saved.set(key, value),
  },
}));

beforeEach(() => saved.clear());

it('keeps one token for each person on a shared phone, the latest first', async () => {
  expect(await readDeviceTokens()).toEqual([]);
  await saveDeviceToken('sita');
  await saveDeviceToken('hari');
  await saveDeviceToken('sita');
  expect(await readDeviceTokens()).toEqual(['sita', 'hari']);
  for (const name of ['a', 'b', 'c', 'd']) await saveDeviceToken(name);
  expect(await readDeviceTokens()).toEqual(['d', 'c', 'b', 'a', 'sita']);
});
