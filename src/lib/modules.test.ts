import { describe, expect, it } from 'vitest';
import { isRightUsed, type Modules } from './modules';

const hotel: Modules = { package: 'HOTEL', restaurant: false, hotel: true };
const both: Modules = { package: 'HOTEL_RESTAURANT', restaurant: true, hotel: true };

describe('isRightUsed', () => {
  it('drops the rights of a side the branch does not run', () => {
    expect(isRightUsed(hotel, 'order.take')).toBe(false);
    expect(isRightUsed(hotel, 'hotel.book')).toBe(true);
    expect(isRightUsed(hotel, 'cash.manage')).toBe(true);
    expect(isRightUsed(both, 'order.take')).toBe(true);
  });

  it('works as a restaurant until it is told', () => {
    expect(isRightUsed(undefined, 'order.take')).toBe(true);
    expect(isRightUsed(undefined, 'hotel.view')).toBe(false);
  });
});
