import type { HourlySales, SalesDay } from '../types';
import { datesBetween, type ReportRange } from './range';

export interface TrendPoint {
  key: string;
  net: number;
  bills: number;
}

/** A point for every day in the range, zero where nothing sold. */
export function dailyTrend(range: ReportRange, days: SalesDay[]): TrendPoint[] {
  const byDate = new Map(days.map((day) => [day.date, day]));
  return datesBetween(range).map((date) => {
    const day = byDate.get(date);
    return { key: date, net: day?.net ?? 0, bills: day?.bills ?? 0 };
  });
}

const OPENING_HOUR = 6;
const LAST_HOUR = 23;

/** A point for every hour of trading: 6 in the morning on, widened for any earlier sale. */
export function hourlyTrend(hours: HourlySales[]): TrendPoint[] {
  const byHour = new Map(hours.map((hour) => [hour.hour, hour]));
  const first = Math.min(OPENING_HOUR, ...hours.map((hour) => hour.hour));
  return Array.from({ length: LAST_HOUR - first + 1 }, (_, index) => {
    const hour = byHour.get(first + index);
    return { key: String(first + index), net: hour?.net ?? 0, bills: hour?.bills ?? 0 };
  });
}
