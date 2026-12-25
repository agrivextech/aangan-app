import type { CleaningRoom, RoomCondition } from '../types';

export const CLEANING_VIEWS = ['MINE', 'TODO', 'ALL'] as const;
export type CleaningView = (typeof CLEANING_VIEWS)[number];

const NEXT: Partial<Record<RoomCondition, RoomCondition>> = {
  DIRTY: 'CLEANING',
  CLEANING: 'CLEAN',
  CLEAN: 'INSPECTED',
};

/** The usual step after this one; a checked room needs nothing. */
export const nextCondition = (condition: RoomCondition) => NEXT[condition] ?? null;

const isToDo = ({ condition }: CleaningRoom) => condition === 'DIRTY' || condition === 'CLEANING';

/** Rooms a guest is coming to first, so they are ready in time. */
export function roomsToShow(rooms: CleaningRoom[], view: CleaningView, userId?: string) {
  const isShown = (room: CleaningRoom) => {
    if (view === 'ALL') return true;
    return isToDo(room) && (view === 'TODO' || (!!userId && room.assignedToId === userId));
  };
  const rank = (room: CleaningRoom) => (room.isWanted && isToDo(room) ? 0 : 1);
  return rooms.filter(isShown).sort((a, b) => rank(a) - rank(b));
}

/** A cleaner given rooms starts on their own; anyone else sees all the work. */
export const firstView = (rooms: CleaningRoom[], userId?: string): CleaningView =>
  roomsToShow(rooms, 'MINE', userId).length ? 'MINE' : 'TODO';
