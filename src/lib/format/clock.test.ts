import { describe, expect, it } from 'vitest';
import { minuteToTime, timeToMinute } from './clock';

describe('clock times', () => {
  it.each([
    [0, '00:00'],
    [485, '08:05'],
    [1439, '23:59'],
  ])('turns %i into %s and back', (minute, time) => {
    expect(minuteToTime(minute)).toBe(time);
    expect(timeToMinute(time)).toBe(minute);
  });
});
