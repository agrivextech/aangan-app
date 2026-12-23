import { randomUUID } from 'expo-crypto';

/** A v4 UUID made on the phone, so a write sent twice is only applied once. */
export const newClientId = (): string => randomUUID();
