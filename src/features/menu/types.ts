import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type PosMenu = Schemas['PosMenuDto'];
export type PosItem = Schemas['PosItemDto'];
export type PosVariant = Schemas['PosVariantDto'];
export type AddonGroup = Schemas['AddonGroupDto'];
export type Addon = Schemas['AddonDto'];
export type NotePreset = Schemas['NotePresetDto'];
export type MenuOrderType = NonNullable<Schemas['OpenOrderDto']['type']>;
export type MenuChannel = 'POS' | 'PARTNER';
