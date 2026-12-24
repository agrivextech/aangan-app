import { authenticateAsync, getEnrolledLevelAsync, SecurityLevel } from 'expo-local-authentication';

/** Whether this phone has a fingerprint, a face or a PIN to ask for. */
export async function hasPhoneLock(): Promise<boolean> {
  // When the phone cannot say, asking is the safe side.
  const level = await getEnrolledLevelAsync().catch(() => SecurityLevel.SECRET);
  return level !== SecurityLevel.NONE;
}

/** Android's own prompt: fingerprint or face, with the phone's PIN when those do not work. */
export async function confirmOwner(message: string): Promise<boolean> {
  const result = await authenticateAsync({
    promptMessage: message,
    requireConfirmation: false,
  }).catch(() => null);
  return !!result?.success;
}
