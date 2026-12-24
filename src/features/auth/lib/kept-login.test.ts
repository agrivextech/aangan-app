import { beforeEach, describe, expect, it, vi } from 'vitest';
import { endSession, readRefreshToken, saveSession } from '@/lib/auth/session';
import { useSessionState } from '@/lib/auth/session-state';
import { keepLogin, loadKeptLogin, resumeLogin, useKeptLogin } from './kept-login';

const store = vi.hoisted(() => ({
  secrets: new Map<string, string>(),
  choices: new Map<string, unknown>(),
  kept: null as string | null,
  isConfirmed: true,
}));
vi.mock('@/lib/storage/secret', () => ({
  secret: {
    get: async (key: string) => store.secrets.get(key) ?? null,
    set: async (key: string, value: string) => void store.secrets.set(key, value),
    del: async (key: string) => void store.secrets.delete(key),
  },
  vault: {
    get: async () => {
      if (!store.isConfirmed) throw new Error('User canceled the authentication');
      return store.kept;
    },
    set: async (value: string) => {
      if (!store.isConfirmed) throw new Error('User canceled the authentication');
      store.kept = value;
    },
    del: async () => void (store.kept = null),
  },
}));
vi.mock('@/lib/storage/kv', () => ({
  kv: {
    get: async (key: string) => store.choices.get(key),
    set: async (key: string, value: unknown) => void store.choices.set(key, value),
    del: async (key: string) => void store.choices.delete(key),
  },
}));

const hari = { name: 'Hari', business: 'Demo Café' };
const person = () => useKeptLogin.getState().person;
const fetchMock = vi.fn();
const answer = (status: number, body: object) =>
  fetchMock.mockResolvedValueOnce({ ok: status < 400, status, json: async () => body });

async function endShift() {
  await saveSession({ accessToken: 'a1', refreshToken: 'r1', expiresIn: '15m' });
  answer(200, { accessToken: 'a2', refreshToken: 'kept', expiresIn: '15m' });
  const isKept = await keepLogin(hari, 'Keep');
  if (isKept) await endSession();
  return isKept;
}

beforeEach(() => {
  store.secrets.clear();
  store.choices.clear();
  store.kept = null;
  store.isConfirmed = true;
  useKeptLogin.setState({ person: null, hasEnded: false });
  useSessionState.setState({ status: 'signed-out' });
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

describe('ending a shift', () => {
  it('leaves only the locked copy on the phone', async () => {
    expect(await endShift()).toBe(true);
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body)).toEqual({
      refreshToken: 'r1',
      keep: true,
    });
    expect(store.kept).toBe('kept');
    expect(await readRefreshToken()).toBeNull();
    expect(person()).toEqual(hari);
  });

  it('stays signed in when the fingerprint is refused at the end of a shift', async () => {
    store.isConfirmed = false;
    expect(await endShift()).toBe(false);
    expect(await readRefreshToken()).toBe('kept');
    expect(person()).toBeNull();
  });
});

describe('coming back', () => {
  it('opens with a fingerprint and uses the copy up', async () => {
    await endShift();
    answer(200, { accessToken: 'a3', refreshToken: 'r3', expiresIn: '15m' });
    expect(await resumeLogin('Open')).toBe('open');
    expect(await readRefreshToken()).toBe('r3');
    expect(store.kept).toBeNull();
    expect(person()).toBeNull();
  });

  it('can be tried again after a refused fingerprint or a lost connection', async () => {
    await endShift();
    store.isConfirmed = false;
    expect(await resumeLogin('Open')).toBe('cancelled');
    store.isConfirmed = true;
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));
    await expect(resumeLogin('Open')).rejects.toThrow('Network');
    expect(store.kept).toBe('kept');
    expect(await readRefreshToken()).toBeNull();
    expect(person()).toEqual(hari);
  });

  it('asks for the password once the API refuses it or a fingerprint was added', async () => {
    await endShift();
    answer(401, { code: 'SESSION_EXPIRED' });
    expect(await resumeLogin('Open')).toBe('ended');
    expect(useKeptLogin.getState()).toEqual({ person: null, hasEnded: true });

    await endShift();
    store.kept = null;
    expect(await resumeLogin('Open')).toBe('ended');
    expect(await readRefreshToken()).toBeNull();
  });

  it('drops a copy left behind when someone is already signed in', async () => {
    await endShift();
    await loadKeptLogin();
    expect(person()).toEqual(hari);
    useSessionState.setState({ status: 'signed-in' });
    await loadKeptLogin();
    expect(store.kept).toBeNull();
    expect(person()).toBeNull();
  });
});
