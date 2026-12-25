import { describe, expect, it } from 'vitest';
import type { Board, CleaningRoom, Stay } from '../types';
import { firstView, nextCondition, roomsToShow } from './cleaning';
import { checkInStop, staysOf } from './desk';
import { repairBody } from './spot';

const room = (number: string, extra: Partial<CleaningRoom> = {}) =>
  ({ roomId: number, number, condition: 'DIRTY', isWanted: false, ...extra }) as CleaningRoom;
const numbers = (rooms: CleaningRoom[]) => rooms.map(({ number }) => number);

describe('rooms to clean', () => {
  const rooms = [
    room('101', { condition: 'CLEAN', isWanted: true }),
    room('102', { assignedToId: 'maya' }),
    room('103', { condition: 'CLEANING', isWanted: true }),
  ];

  it('puts the rooms guests wait for first', () => {
    expect(numbers(roomsToShow(rooms, 'TODO'))).toEqual(['103', '102']);
    expect(numbers(roomsToShow(rooms, 'ALL'))).toEqual(['103', '101', '102']);
  });

  it('starts a cleaner on their own rooms', () => {
    expect(numbers(roomsToShow(rooms, 'MINE', 'maya'))).toEqual(['102']);
    expect(firstView(rooms, 'maya')).toBe('MINE');
    expect(firstView(rooms, 'hari')).toBe('TODO');
  });

  it('never counts rooms given to nobody as a person’s own', () => {
    expect(roomsToShow([room('104')], 'MINE', undefined)).toEqual([]);
  });

  it('knows the next step', () => {
    expect(nextCondition('DIRTY')).toBe('CLEANING');
    expect(nextCondition('INSPECTED')).toBeNull();
  });
});

describe('the front desk', () => {
  const stay = (id: string, extra: Partial<Stay>) =>
    ({
      id,
      status: 'IN_HOUSE',
      bookingStatus: 'CONFIRMED',
      departure: '2026-12-28',
      ...extra,
    }) as Stay;
  const board = {
    businessDate: '2026-12-26',
    rooms: [
      { id: 'r1', isReady: true },
      { id: 'r2', isReady: false },
    ],
    stays: [
      stay('late', { departure: '2026-12-25' }),
      stay('here', {}),
      stay('new', { status: 'RESERVED' }),
    ],
  } as Board;

  it('keeps someone who should have left among those leaving', () => {
    expect(staysOf(board, 'leaving').map(({ id }) => id)).toEqual(['late']);
    expect(staysOf(board, 'staying').map(({ id }) => id)).toEqual(['here']);
    expect(staysOf(board, 'arriving').map(({ id }) => id)).toEqual(['new']);
  });

  it('says the first thing that stops a check-in', () => {
    const { rooms } = board;
    expect(checkInStop(stay('a', { isIdKnown: false }), rooms)).toBe('papers');
    expect(checkInStop(stay('a', { isIdKnown: true, roomId: null }), rooms)).toBe('room');
    expect(checkInStop(stay('a', { isIdKnown: true, roomId: 'r2' }), rooms)).toBe('dirty');
    expect(checkInStop(stay('a', { isIdKnown: true, roomId: 'r1' }), rooms)).toBeNull();
  });
});

describe('repairBody', () => {
  const draft = { roomId: '', place: ' Lobby ', title: 'Lamp is broken', imageIds: [] };

  it('sends a place only when there is no room', () => {
    expect(repairBody({ ...draft, priority: 'HIGH' })).toMatchObject({ place: 'Lobby' });
    expect(repairBody({ ...draft, priority: 'HIGH', roomId: 'r1' })).not.toHaveProperty('place');
  });

  it('waits until it says what and where', () => {
    expect(repairBody({ ...draft, priority: 'LOW', place: ' ' })).toBeNull();
    expect(repairBody({ ...draft, priority: 'LOW', title: 'ab' })).toBeNull();
  });
});
