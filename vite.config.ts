import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { artPack } from './scripts/art-pack.ts'
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  build: {
    rolldownOptions: {
      output: {
        assetFileNames: 'assets/[hash][extname]',
        codeSplitting: { groups: [{ name: 'storage', test: /node_modules[\/](dexie|zod)[\/]/ }] },
      },
    },
  },
  plugins: [
    artPack(),
    react(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: 'script',
      manifest: {
        name: 'STARDEU · 人生角色面板',
        short_name: 'STARDEU',
        lang: 'zh-CN',
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: '#21284c',
        background_color: '#21284c',
        icons: [
          { src: 'star.png', sizes: '192x192', type: 'image/png' },
          { src: 'star-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,png,jpg,woff2,svg,txt,webmanifest}'],
        cleanupOutdatedCaches: true,
        // Let an installed copy use the new assets on its next navigation without discarding open forms.
        skipWaiting: true,
        clientsClaim: true,
        navigateFallback: 'index.html',
      },
    }),
  ],
})
