import type { RoomGuest } from '../types';

/** A room number from its start, or any part of the guest's name. */
export function findRooms(rooms: RoomGuest[], search: string): RoomGuest[] {
  const wanted = search.trim().toLowerCase();
  if (!wanted) return rooms;
  return rooms.filter(
    ({ room, guest }) =>
      room.toLowerCase().startsWith(wanted) || guest.toLowerCase().includes(wanted),
  );
}
