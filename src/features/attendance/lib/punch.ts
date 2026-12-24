import { confirmOwner, hasPhoneLock } from '@/features/auth';
import { api } from '@/lib/api/client';
import { ApiError, isApiError } from '@/lib/api/api-error';
import { unwrap } from '@/lib/api/unwrap';
import { forgetPhoneKey, phoneKey } from './phone-key';
import { whereabouts } from './whereabouts';

export interface PunchRequest {
  userId: string;
  /** What the phone shows while it asks for the fingerprint. */
  prompt: string;
}

/** Clocks in or out from this phone. Null when the person did not confirm. */
export async function punch({ userId, prompt }: PunchRequest) {
  if (!(await hasPhoneLock())) throw new ApiError(0, { code: 'PHONE_LOCK_NEEDED' });
  if (!(await confirmOwner(prompt))) return null;
  const seen = await whereabouts();
  const send = async () => {
    const key = await phoneKey(userId);
    return unwrap(await api.POST('/v1/attendance/clock/phone-punch', { body: { key, ...seen } }));
  };
  try {
    return await send();
  } catch (error) {
    // A manager removed this phone, so it introduces itself again.
    if (!isApiError(error) || error.code !== 'PHONE_UNKNOWN') throw error;
    await forgetPhoneKey(userId);
    return send();
  }
}
