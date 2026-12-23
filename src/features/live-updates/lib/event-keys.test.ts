import { EVENT_KEYS, RECONNECT_KEYS, uniqueKeys } from './event-keys';

describe('event keys', () => {
  it('refreshes orders and the floor when an order changes', () => {
    expect(EVENT_KEYS['order.updated']).toEqual([['orders'], ['floor']]);
  });

  it('refreshes each list once after a reconnect', () => {
    const names = RECONNECT_KEYS.map((key) => key[0]);
    expect(new Set(names).size).toBe(names.length);
    expect(names).toEqual(
      expect.arrayContaining(['orders', 'floor', 'kitchen', 'pos-menu', 'notifications']),
    );
  });

  it('drops repeated keys', () => {
    expect(uniqueKeys([['a'], ['a'], ['b', 1]])).toEqual([['a'], ['b', 1]]);
  });
});
