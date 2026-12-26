import { isTopicOn, isUrgent, topicsFor } from './alert-topics';

const holding =
  (...permissions: string[]) =>
  (permission: string) =>
    permissions.includes(permission);
const waiter = holding('order.view', 'order.add', 'order.edit');
const cook = holding('kitchen.view', 'stock.shelf');
const cashier = holding('order.add', 'kitchen.view');

describe('alert topics', () => {
  it('offers only what the role hears about', () => {
    expect(topicsFor(waiter)).toEqual(['tables', 'food', 'online']);
    expect(topicsFor(cook)).toEqual(['kitchen', 'stock']);
  });

  it('starts with kitchen tickets on for cooks and off at the counter', () => {
    expect(isTopicOn('kitchen', {}, cook)).toBe(true);
    expect(isTopicOn('kitchen', {}, cashier)).toBe(false);
    expect(isTopicOn('kitchen', { kitchen: true }, cashier)).toBe(true);
  });

  it('follows the choice made on this phone', () => {
    expect(isTopicOn('tables', {}, waiter)).toBe(true);
    expect(isTopicOn('tables', { tables: false }, waiter)).toBe(false);
  });

  it('says only waiting work out loud', () => {
    expect(isUrgent('table.bill')).toBe(true);
    expect(isUrgent('stock.low')).toBe(false);
    expect(isUrgent('toString')).toBe(false);
  });
});
