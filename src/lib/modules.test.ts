import { describe, expect, it } from 'vitest';
import { hasPart, isMethodUsed, isRightUsed, type Modules } from './modules';

const hotel: Modules = { package: 'HOTEL', restaurant: false, hotel: true, off: ['TABLES'] };
const both: Modules = { package: 'HOTEL_RESTAURANT', restaurant: true, hotel: true, off: [] };

describe('isRightUsed', () => {
  it('drops the rights of a side the branch does not run', () => {
    expect(isRightUsed(hotel, 'order.take')).toBe(false);
    expect(isRightUsed(hotel, 'hotel.book')).toBe(true);
    expect(isRightUsed(hotel, 'cash.manage')).toBe(true);
    expect(isRightUsed(both, 'order.take')).toBe(true);
  });

  it('drops the rights of a part that is off', () => {
    const modules: Modules = { ...both, off: ['ORDERS'] };
    expect(isRightUsed(modules, 'order.take')).toBe(false);
    expect(isRightUsed(modules, 'bill.create')).toBe(true);
  });

  it('works as a restaurant until it is told', () => {
    expect(isRightUsed(undefined, 'order.take')).toBe(true);
    expect(isRightUsed(undefined, 'hotel.view')).toBe(false);
  });
});

describe('hasPart', () => {
  it('hides only what is switched off, and nothing before the branch has said', () => {
    expect(hasPart(hotel, 'TABLES')).toBe(false);
    expect(hasPart(both, 'TABLES')).toBe(true);
    expect(hasPart(undefined, 'TABLES')).toBe(true);
  });

  it('keeps selling on what a till saved before parts could be hidden', () => {
    const saved = { ...both, off: undefined } as unknown as Modules;
    expect(hasPart(saved, 'ORDERS')).toBe(true);
  });
});

describe('isMethodUsed', () => {
  it('takes no vouchers or credit once their part is off, and always cash', () => {
    const modules: Modules = { ...both, off: ['VOUCHERS'] };
    expect(isMethodUsed(modules, 'GIFT_VOUCHER')).toBe(false);
    expect(isMethodUsed(modules, 'CUSTOMER_CREDIT')).toBe(true);
    expect(isMethodUsed(modules, 'CASH')).toBe(true);
  });
});
