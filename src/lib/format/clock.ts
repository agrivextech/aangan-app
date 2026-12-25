const pad = (value: number) => String(value).padStart(2, '0');

/** 1290 → "21:30". */
export const minuteToTime = (minute: number) =>
  `${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`;

/** "21:30" → 1290. */
export function timeToMinute(time: string): number {
  const [hour = 0, minute = 0] = time.split(':').map(Number);
  return hour * 60 + minute;
}
