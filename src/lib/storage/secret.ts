import * as SecureStore from 'expo-secure-store';

/** Values Android encrypts with a key only this app can use. */
export const secret = {
  get: (key: string): Promise<string | null> => SecureStore.getItemAsync(key),
  set: (key: string, value: string): Promise<void> => SecureStore.setItemAsync(key, value),
  del: (key: string): Promise<void> => SecureStore.deleteItemAsync(key),
};

const VAULT_KEY = 'kept-token';

/**
 * One value that only a fingerprint or face opens. Android itself holds the key, and throws it
 * away when a fingerprint is added to the phone: the value then reads as null.
 */
export const vault = {
  isAvailable: (): boolean => SecureStore.canUseBiometricAuthentication(),
  get: (prompt: string): Promise<string | null> =>
    SecureStore.getItemAsync(VAULT_KEY, lockedWith(prompt)),
  set: (value: string, prompt: string): Promise<void> =>
    SecureStore.setItemAsync(VAULT_KEY, value, lockedWith(prompt)),
  del: (): Promise<void> => SecureStore.deleteItemAsync(VAULT_KEY),
};

const lockedWith = (prompt: string): SecureStore.SecureStoreOptions => ({
  requireAuthentication: true,
  authenticationPrompt: prompt,
  requireConfirmation: false,
});
