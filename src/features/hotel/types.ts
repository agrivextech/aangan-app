import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type CleaningRoom = Schemas['CleaningRoomDto'];
export type RoomCondition = Schemas['RoomCondition'];
export type Repair = Schemas['RepairDto'];
export type RepairPriority = Schemas['RepairPriority'];
export type NewRepair = Schemas['NewRepairDto'];
export type NewLostItem = Schemas['SaveLostItemDto'];
export type StayRequest = Schemas['StaffStayRequestDto'];
export type Stay = Schemas['StayDto'];
export type Board = Schemas['BoardDto'];
