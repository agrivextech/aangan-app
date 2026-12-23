import * as SecureStore from 'expo-secure-store';

/** Values Android encrypts with a key only this app can use. */
export const secret = {
  get: (key: string): Promise<string | null> => SecureStore.getItemAsync(key),
  set: (key: string, value: string): Promise<void> => SecureStore.setItemAsync(key, value),
  del: (key: string): Promise<void> => SecureStore.deleteItemAsync(key),
};
