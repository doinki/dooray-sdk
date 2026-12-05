import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: 'node',
    globals: true,
    passWithNoTests: true,
    restoreMocks: true,
    unstubEnvs: true,
  },
});
