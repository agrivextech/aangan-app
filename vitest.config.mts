import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/** Unit tests cover plain logic; screens are checked on a device. */
export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  define: { __DEV__: true },
  test: { globals: true, include: ['src/**/*.test.ts'] },
});
