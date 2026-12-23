import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type Kot = Schemas['KotDto'];
export type KotLine = Schemas['KotLineDto'];
export type KitchenStation = Schemas['StationDto'];
export type KitchenLineStatus = Schemas['LineStatusDto']['status'];
