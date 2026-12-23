import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type Rider = Schemas['RiderDto'];
export type DeliveryPartner = Schemas['DeliveryPartnerDto'];
export type DeliveryStep = Schemas['DeliveryStepDto'];
