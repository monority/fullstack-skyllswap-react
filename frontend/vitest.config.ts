import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/__tests__/setup.ts'],
    coverage: {
      reporter: ['text', 'lcov'],
      // Plancher anti-régression calibré sur la couverture actuelle
      // (~67 % stmts / 53 % branches) ; à relever au fil des ajouts de tests.
      thresholds: {
        global: {
          branches: 50,
          functions: 65,
          lines: 60,
          statements: 60,
        },
      },
    },
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
  },
});
