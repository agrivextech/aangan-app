import { beforeEach, describe, expect, it, vi } from 'vitest';
import { endSession } from '@/lib/auth/session';
import { useSessionState } from '@/lib/auth/session-state';
import { usePreferences } from '@/lib/storage/preferences';
import { lock, unlock, useLockState, wasAwayLong } from './lock-state';
import { hasPhoneLock } from './phone-lock';

vi.mock('./phone-lock', () => ({ hasPhoneLock: vi.fn() }));
vi.mock('@/lib/storage/secret', () => ({ secret: { get: vi.fn(), set: vi.fn(), del: vi.fn() } }));
vi.mock('@/lib/storage/kv', () => ({ kv: { get: vi.fn(), set: vi.fn(), del: vi.fn() } }));

const isLocked = () => useLockState.getState().isLocked;

describe('lock', () => {
  beforeEach(() => {
    unlock();
    vi.mocked(hasPhoneLock).mockResolvedValue(true);
    usePreferences.setState({ hasLock: true });
    useSessionState.setState({ status: 'signed-in' });
  });

  it('is off until someone wants it', () => {
    expect(usePreferences.getInitialState().hasLock).toBe(false);
  });

  it('locks a signed-in app', async () => {
    await lock();
    expect(isLocked()).toBe(true);
  });

  it('leaves the sign-in screen alone', async () => {
    useSessionState.setState({ status: 'signed-out' });
    await lock();
    expect(isLocked()).toBe(false);
  });

  it('stays open when turned off', async () => {
    usePreferences.setState({ hasLock: false });
    await lock();
    expect(isLocked()).toBe(false);
  });

  it('stays open on a phone without a lock, where nothing could open it again', async () => {
    vi.mocked(hasPhoneLock).mockResolvedValue(false);
    await lock();
    expect(isLocked()).toBe(false);
  });

  it('opens when the session ends, so sign-in can be reached', async () => {
    await lock();
    await endSession();
    expect(isLocked()).toBe(false);
  });
});

describe('wasAwayLong', () => {
  it('allows a minute away', () => {
    expect(wasAwayLong(1_000, 60_999)).toBe(false);
    expect(wasAwayLong(1_000, 61_000)).toBe(true);
  });

  it('waits as long as the business says', () => {
    expect(wasAwayLong(0, 4 * 60_000, 5)).toBe(false);
    expect(wasAwayLong(0, 5 * 60_000, 5)).toBe(true);
    expect(wasAwayLong(1_000, 1_000, 0)).toBe(true);
  });

  it('does not trust a clock that went back', () => {
    expect(wasAwayLong(5_000, 4_000)).toBe(true);
  });
});
