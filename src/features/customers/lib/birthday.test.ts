import { describe, expect, it } from 'vitest';
import { birthdayIn } from './birthday';

describe('birthdayIn', () => {
  it('counts the days, also over the new year', () => {
    expect(birthdayIn('1992-12-23T00:00:00.000Z', '2026-12-23')).toBe(0);
    expect(birthdayIn('1992-12-25', '2026-12-23')).toBe(2);
    expect(birthdayIn('1992-01-02', '2026-12-30')).toBe(3);
  });

  it('keeps 29 February on the 28th in a year without one', () => {
    expect(birthdayIn('1992-02-29', '2027-02-28')).toBe(0);
    expect(birthdayIn('1992-02-29', '2028-02-28')).toBe(1);
  });

  it('says nothing when it is far off, just gone or not known', () => {
    expect(birthdayIn('1992-03-01', '2026-12-23')).toBeNull();
    expect(birthdayIn('1992-12-22', '2026-12-23')).toBeNull();
    expect(birthdayIn(null, '2026-12-23')).toBeNull();
  });
});
