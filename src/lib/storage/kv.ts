import Storage from 'expo-sqlite/kv-store';

/** A small key-value store on this phone; survives restarts and lost connections. */
export const kv = {
  get: async <T>(key: string): Promise<T | undefined> => {
    const text = await Storage.getItem(key);
    return text === null ? undefined : (JSON.parse(text) as T);
  },
  set: (key: string, value: unknown): Promise<void> => Storage.setItem(key, JSON.stringify(value)),
  del: async (key: string): Promise<void> => {
    await Storage.removeItem(key);
  },
};
