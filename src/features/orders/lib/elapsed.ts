const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;

export type Elapsed =
  | { unit: 'minutes'; minutes: number }
  | { unit: 'hours'; hours: number; minutes: number }
  | { unit: 'days'; days: number };

/** Minutes as the till says them: "45 min", "8 h 31 min", then whole days. */
export function splitMinutes(total: number): Elapsed {
  if (total < MINUTES_PER_HOUR) return { unit: 'minutes', minutes: total };
  if (total < MINUTES_PER_DAY) {
    return {
      unit: 'hours',
      hours: Math.floor(total / MINUTES_PER_HOUR),
      minutes: total % MINUTES_PER_HOUR,
    };
  }
  return { unit: 'days', days: Math.floor(total / MINUTES_PER_DAY) };
}
