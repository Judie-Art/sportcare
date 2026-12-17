import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'SportCare',
        short_name: 'SportCare',
        description: 'Suivi sportif et rééducation',
        lang: 'fr',
        start_url: '/',
        display: 'standalone',
        background_color: '#141821',
        theme_color: '#141821',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        // Les appels à Supabase passent toujours par le réseau (app en ligne uniquement).
        runtimeCaching: [],
      },
    }),
  ],
})
