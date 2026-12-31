import { defineConfig } from 'vitest/config';

export default defineConfig({
  // O Phaser sozinho passa do limite padrão de 500 kB.
  build: { chunkSizeWarningLimit: 1600 },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
