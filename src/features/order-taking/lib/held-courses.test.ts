import { describe, expect, it } from 'vitest';
import type { OrderLine } from '@/features/orders';
import { heldCourses } from './held-courses';

const line = (course: number, quantity: number, status: OrderLine['status']) =>
  ({ course, quantity, status }) as OrderLine;

describe('heldCourses', () => {
  it('counts what is held in each course, in serving order', () => {
    const lines = [line(3, 1, 'HELD'), line(2, 2, 'HELD'), line(1, 4, 'SENT'), line(2, 1, 'HELD')];
    expect(heldCourses(lines)).toEqual([
      { course: 2, count: 3 },
      { course: 3, count: 1 },
    ]);
  });

  it('forgets a course once it is sent or cancelled', () => {
    expect(heldCourses([line(2, 1, 'SENT'), line(3, 1, 'CANCELLED')])).toEqual([]);
  });
});
