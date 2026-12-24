/** The browser preview is for development only, so its session lives in the tab. */
export const secret = {
  get: async (key: string): Promise<string | null> => sessionStorage.getItem(key),
  set: async (key: string, value: string): Promise<void> => sessionStorage.setItem(key, value),
  del: async (key: string): Promise<void> => sessionStorage.removeItem(key),
};

/** A browser tab has no fingerprint to ask for. */
export const vault = {
  isAvailable: (): boolean => false,
  get: async (_prompt: string): Promise<string | null> => null,
  set: async (_value: string, _prompt: string): Promise<void> => undefined,
  del: async (): Promise<void> => undefined,
};
