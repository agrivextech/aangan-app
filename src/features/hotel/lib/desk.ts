import type { Board, Stay } from '../types';

export type StayGroup = 'arriving' | 'leaving' | 'staying';

/** The hotel's day decides, not the clock: the night audit moves it. */
export function staysOf({ stays, businessDate }: Board, group: StayGroup): Stay[] {
  const isHere = (stay: Stay) => stay.status === 'IN_HOUSE';
  const isIn: Record<StayGroup, (stay: Stay) => boolean> = {
    arriving: (stay) => stay.status === 'RESERVED',
    leaving: (stay) => isHere(stay) && stay.departure <= businessDate,
    staying: (stay) => isHere(stay) && stay.departure > businessDate,
  };
  return stays.filter(isIn[group]);
}

export type CheckInStop = 'tentative' | 'papers' | 'room' | 'dirty';

/** What to sort out at the desk before the guest can have the room. */
export function checkInStop(stay: Stay, rooms: Board['rooms']): CheckInStop | null {
  if (stay.bookingStatus === 'TENTATIVE') return 'tentative';
  if (!stay.isIdKnown) return 'papers';
  if (!stay.roomId) return 'room';
  return rooms.find(({ id }) => id === stay.roomId)?.isReady ? null : 'dirty';
}
