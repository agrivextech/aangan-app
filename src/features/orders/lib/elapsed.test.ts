import { describe, expect, it } from 'vitest';
import { splitMinutes } from './elapsed';

describe('splitMinutes', () => {
  it('keeps short waits in minutes', () => {
    expect(splitMinutes(0)).toEqual({ unit: 'minutes', minutes: 0 });
    expect(splitMinutes(59)).toEqual({ unit: 'minutes', minutes: 59 });
  });

  it('switches to hours, then whole days', () => {
    expect(splitMinutes(511)).toEqual({ unit: 'hours', hours: 8, minutes: 31 });
    expect(splitMinutes(1439)).toEqual({ unit: 'hours', hours: 23, minutes: 59 });
    expect(splitMinutes(3000)).toEqual({ unit: 'days', days: 2 });
  });
});
