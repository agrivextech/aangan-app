import type { KitchenLineStatus, Kot, KotLine } from '../types';

/** Minutes after which a ticket starts to look slow, then late. */
export const SLOW_AFTER_MIN = 10;
export const LATE_AFTER_MIN = 20;

export type TicketAge = 'fresh' | 'slow' | 'late';

export function ticketAge(minutes: number): TicketAge {
  if (minutes >= LATE_AFTER_MIN) return 'late';
  return minutes >= SLOW_AFTER_MIN ? 'slow' : 'fresh';
}

/** One tap moves a dish along: waiting, cooking, ready. A tap on ready takes it back. */
export function nextLineStatus(status: KotLine['status']): KitchenLineStatus | null {
  switch (status) {
    case 'SENT':
      return 'PREPARING';
    case 'PREPARING':
      return 'READY';
    case 'READY':
      return 'PREPARING';
    default:
      return null;
  }
}

export interface Course {
  course: number;
  lines: KotLine[];
}

/** Lines grouped by course, in course order; the API already sorts them. */
export function byCourse(lines: KotLine[]): Course[] {
  const courses: Course[] = [];
  for (const line of lines) {
    const last = courses.at(-1);
    if (last?.course === line.course) last.lines.push(line);
    else courses.push({ course: line.course, lines: [line] });
  }
  return courses;
}

/** Dishes still to cook; cancelled and served ones do not count. */
export function cookingLeft(kot: Kot): number {
  return kot.items.filter((line) => line.status === 'SENT' || line.status === 'PREPARING').length;
}

/** Whole minutes between sending and bumping. */
export function minutesTaken(kot: Kot): number | null {
  if (!kot.bumpedAt) return null;
  return Math.round((Date.parse(kot.bumpedAt) - Date.parse(kot.createdAt)) / 60_000);
}

/** Ids not seen before, so the screen can chime once per new ticket. */
export function newIds(seen: ReadonlySet<string>, tickets: Kot[]): string[] {
  return tickets.map((kot) => kot.id).filter((id) => !seen.has(id));
}
