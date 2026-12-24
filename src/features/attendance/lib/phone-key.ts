import { Platform } from 'react-native';
import { api } from '@/lib/api/client';
import { unwrap } from '@/lib/api/unwrap';
import { secret } from '@/lib/storage/secret';
import { newClientId } from '@/lib/utils/client-id';

const PHONE_KEY = 'attendance-phone';
const keyOf = (userId: string) => `attendance-key.${userId}`;

/** The same for everyone who signs in here, so one phone clocking in two people shows. */
async function phoneId(): Promise<string> {
  const known = await secret.get(PHONE_KEY);
  if (known) return known;
  const made = newClientId();
  await secret.set(PHONE_KEY, made);
  return made;
}

function phoneName(): string {
  if (Platform.OS !== 'android') return 'Browser';
  const { Brand, Model } = Platform.constants;
  return `${Brand} ${Model}`.trim().slice(0, 80) || 'Android';
}

/** What proves to the API that this is the person's own phone. Asked for on first use. */
export async function phoneKey(userId: string): Promise<string> {
  const known = await secret.get(keyOf(userId));
  if (known) return known;
  const body = { phoneId: await phoneId(), name: phoneName() };
  const { key } = unwrap(await api.POST('/v1/attendance/clock/phone', { body }));
  await secret.set(keyOf(userId), key);
  return key;
}

export const forgetPhoneKey = (userId: string): Promise<void> => secret.del(keyOf(userId));
