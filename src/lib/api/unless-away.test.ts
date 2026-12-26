import { describe, expect, it } from 'vitest';
import { isNetworkError } from '@/lib/offline/network-error';
import { unlessAway } from './unless-away';

const answer = (status: number, body: string) =>
  unlessAway(Promise.resolve(new Response(body, { status })));

describe('unlessAway', () => {
  it.each([
    ['maintenance', 503, '{"code":"MAINTENANCE"}'],
    ['a gateway in place of the API', 502, '<html>Bad gateway</html>'],
  ])('treats %s as a lost connection, so the order is saved here', async (_, status, body) => {
    const error = await answer(status, body).catch((e: unknown) => e);
    expect(isNetworkError(error)).toBe(true);
  });

  it('leaves what the API says about a bank, and everything else, alone', async () => {
    const bank = await answer(502, '{"code":"QR_PROVIDER_DOWN"}');
    expect(await bank.json()).toEqual({ code: 'QR_PROVIDER_DOWN' });
    expect((await answer(422, '{}')).status).toBe(422);
    expect((await answer(500, '')).status).toBe(500);
  });
});
