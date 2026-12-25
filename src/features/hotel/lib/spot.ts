import type { NewRepair, RepairPriority } from '../types';

/** A room, or a place in words such as the lobby. */
export interface Spot {
  roomId: string;
  place: string;
}

export const PRIORITIES = ['LOW', 'NORMAL', 'HIGH', 'URGENT'] as const satisfies RepairPriority[];

const SHORTEST_TITLE = 3;

export const hasSpot = ({ roomId, place }: Spot) => !!roomId || !!place.trim();

export const spotBody = ({ roomId, place }: Spot) =>
  roomId ? { roomId } : { place: place.trim() };

export interface RepairDraft extends Spot {
  title: string;
  priority: RepairPriority;
  imageIds: string[];
}

/** What to send, or null while something is missing. */
export function repairBody(draft: RepairDraft): NewRepair | null {
  const title = draft.title.trim();
  if (title.length < SHORTEST_TITLE || !hasSpot(draft)) return null;
  const { priority, imageIds } = draft;
  return { ...spotBody(draft), title, priority, imageIds };
}
