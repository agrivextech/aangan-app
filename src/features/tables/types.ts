import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type Area = Schemas['AreaDto'];
export type Table = Schemas['TableDto'];
export type TableStatus = Table['status'];
