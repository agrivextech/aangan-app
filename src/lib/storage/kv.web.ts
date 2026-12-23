/** The browser preview keeps the same values in local storage. */
export const kv = {
  get: async <T>(key: string): Promise<T | undefined> => {
    const text = localStorage.getItem(key);
    return text === null ? undefined : (JSON.parse(text) as T);
  },
  set: async (key: string, value: unknown): Promise<void> =>
    localStorage.setItem(key, JSON.stringify(value)),
  del: async (key: string): Promise<void> => localStorage.removeItem(key),
};
