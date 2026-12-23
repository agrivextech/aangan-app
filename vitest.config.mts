import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

/** Packages that need a phone: React Native itself, Expo, and what builds on them. */
const NATIVE = /^(lucide-)?(react-native|expo|@react-native(-community)?)([-/].*)?$/;

/** Unit tests cover plain logic; screens are checked on a device. */
export default defineConfig({
  resolve: {
    alias: [
      { find: '@', replacement: path('./src') },
      { find: NATIVE, replacement: path('./src/test/native-stub.ts') },
      { find: /^.*\.wav$/, replacement: path('./src/test/native-stub.ts') },
    ],
  },
  define: { __DEV__: true },
  test: { globals: true, include: ['src/**/*.test.ts'] },
});
