import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type Order = Schemas['OrderDto'];
export type OrderLine = Schemas['OrderLineDto'];
export type OrderType = Order['type'];
export type DeliveryStatus = NonNullable<Order['deliveryStatus']>;

/** What a delivery order needs before it opens: where it goes, or which app brought it. */
export type DeliveryDetails = Pick<
  Schemas['OpenOrderDto'],
  | 'customerId'
  | 'deliveryPhone'
  | 'deliveryAddress'
  | 'deliveryCharge'
  | 'deliveryPartnerId'
  | 'partnerOrderRef'
  | 'note'
>;
