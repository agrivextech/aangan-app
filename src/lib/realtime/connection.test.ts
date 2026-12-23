import { LIVE_SAFETY_MS, livePoll, setLive } from './connection';

describe('livePoll', () => {
  afterEach(() => setLive(false));

  it('polls at the offline pace without the socket', () => {
    expect(livePoll(5_000)()).toBe(5_000);
  });

  it('slows to the safety net while the socket is live', () => {
    const poll = livePoll(5_000);
    setLive(true);
    expect(poll()).toBe(LIVE_SAFETY_MS);
  });

  it('never polls faster than asked', () => {
    setLive(true);
    expect(livePoll(120_000)()).toBe(120_000);
  });
});
