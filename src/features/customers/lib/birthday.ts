const DAY_MS = 24 * 60 * 60 * 1000;
/** Close enough that staff would wish the guest or bring out a cake. */
const SOON_DAYS = 7;

const todayInNepal = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kathmandu' }).format(new Date());

/** Days until the birthday, 0 on the day, or null when it is not within a week. */
export function birthdayIn(birthday: string | null | undefined, today = todayInNepal()) {
  if (!birthday) return null;
  const start = Date.parse(today);
  const [month, day] = birthday.slice(5, 10).split('-').map(Number);
  const year = new Date(start).getUTCFullYear();
  // Day 0 of the next month is this month's last: 29 February becomes the 28th.
  const dates = [year, year + 1].map((y) =>
    Math.min(Date.UTC(y, month! - 1, day), Date.UTC(y, month!, 0)),
  );
  const next = dates.find((date) => date >= start);
  const days = next === undefined ? Infinity : (next - start) / DAY_MS;
  return days <= SOON_DAYS ? days : null;
}
