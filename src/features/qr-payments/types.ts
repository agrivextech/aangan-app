import type { components } from '@/lib/api/schema';

type Schemas = components['schemas'];

export type QrPayment = Schemas['QrPaymentDto'];
export type QrStatus = QrPayment['status'];
export type QrMethod = Schemas['QrMethodDto'];
export type StartQrInput = Schemas['StartQrPaymentDto'];
