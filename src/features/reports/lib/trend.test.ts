import { describe, expect, it } from 'vitest';
import { dailyTrend, hourlyTrend } from './trend';

const day = (date: string, net: number) => ({
  date,
  net,
  bills: 1,
  gross: net,
  discount: 0,
  serviceCharge: 0,
  vat: 0,
  delivery: 0,
  guests: 0,
});

describe('dailyTrend', () => {
  it('fills days with no sales', () => {
    const points = dailyTrend({ from: '2026-12-01', to: '2026-12-03' }, [day('2026-12-02', 500)]);
    expect(points.map((point) => point.net)).toEqual([0, 500, 0]);
  });
});

describe('hourlyTrend', () => {
  it('runs from six to eleven at night, earlier if a sale came earlier', () => {
    expect(hourlyTrend([])).toHaveLength(18);
    const early = hourlyTrend([{ hour: 4, bills: 2, net: 900 }]);
    expect(early[0]).toEqual({ key: '4', net: 900, bills: 2 });
    expect(early).toHaveLength(20);
  });
});
