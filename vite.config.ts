import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // O Phaser sozinho passa do limite padrão de 500 kB.
  build: { chunkSizeWarningLimit: 1600 },
  // PWA: instalável e jogável sem internet. A versão nova vale na próxima abertura,
  // sem recarregar no meio de uma partida.
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      useCredentials: true,
      includeAssets: ['apple-touch-icon.png'],
      manifest: {
        name: 'Mystery Dungeon',
        short_name: 'Mystery Dungeon',
        description: 'Explore uma cripta em turnos, no celular ou no computador.',
        lang: 'pt-BR',
        display: 'standalone',
        theme_color: '#15111f',
        background_color: '#15111f',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
