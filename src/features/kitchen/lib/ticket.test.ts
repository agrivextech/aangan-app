import { describe, expect, it } from 'vitest';
import type { Kot, KotLine } from '../types';
import { byCourse, cookingLeft, minutesTaken, newIds, nextLineStatus, ticketAge } from './ticket';

const line = (id: string, course: number, status: KotLine['status'] = 'SENT') =>
  ({ id, course, status }) as KotLine;
const kot = (items: KotLine[], over: Partial<Kot> = {}) => ({ id: 'k', items, ...over }) as Kot;

describe('ticketAge', () => {
  it('turns slow at ten minutes and late at twenty', () => {
    expect([0, 9, 10, 19, 20, 45].map(ticketAge)).toEqual([
      'fresh',
      'fresh',
      'slow',
      'slow',
      'late',
      'late',
    ]);
  });
});

describe('nextLineStatus', () => {
  it('moves a dish forward and lets a ready one go back to cooking', () => {
    expect(nextLineStatus('SENT')).toBe('PREPARING');
    expect(nextLineStatus('PREPARING')).toBe('READY');
    expect(nextLineStatus('READY')).toBe('PREPARING');
  });

  it('leaves served and cancelled dishes alone', () => {
    expect(nextLineStatus('SERVED')).toBeNull();
    expect(nextLineStatus('CANCELLED')).toBeNull();
  });
});

describe('byCourse', () => {
  it('groups lines that share a course', () => {
    const courses = byCourse([line('a', 1), line('b', 1), line('c', 2)]);
    expect(courses.map((c) => [c.course, c.lines.map((l) => l.id)])).toEqual([
      [1, ['a', 'b']],
      [2, ['c']],
    ]);
  });
});

describe('cookingLeft', () => {
  it('counts only dishes still waiting or cooking', () => {
    const items = [line('a', 1), line('b', 1, 'PREPARING'), line('c', 1, 'READY')];
    expect(cookingLeft(kot([...items, line('d', 1, 'CANCELLED')]))).toBe(2);
  });
});

describe('minutesTaken', () => {
  it('measures from sending to bumping', () => {
    const done = kot([], {
      createdAt: '2026-12-18T09:00:00.000Z',
      bumpedAt: '2026-12-18T09:14:20.000Z',
    });
    expect(minutesTaken(done)).toBe(14);
    expect(minutesTaken(kot([], { bumpedAt: null }))).toBeNull();
  });
});

describe('newIds', () => {
  it('returns tickets not seen before', () => {
    expect(newIds(new Set(['a']), [kot([], { id: 'a' }), kot([], { id: 'b' })])).toEqual(['b']);
  });
});
