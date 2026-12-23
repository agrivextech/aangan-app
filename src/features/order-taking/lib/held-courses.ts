import type { OrderLine } from '@/features/orders';

export interface HeldCourse {
  course: number;
  count: number;
}

/** Courses kept back from the kitchen, in serving order. */
export function heldCourses(lines: OrderLine[]): HeldCourse[] {
  const counts = new Map<number, number>();
  for (const line of lines) {
    if (line.status !== 'HELD') continue;
    counts.set(line.course, (counts.get(line.course) ?? 0) + line.quantity);
  }
  return [...counts]
    .map(([course, count]) => ({ course, count }))
    .sort((a, b) => a.course - b.course);
}
