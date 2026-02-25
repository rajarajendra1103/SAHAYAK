import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: {
        enabled: true
      },
      workbox: {
        globPatterns: command === 'serve' ? [] : ['**/*.{js,css,html}'], // Use empty array in dev to avoid glob mismatch warnings
        navigateFallback: 'index.html',
        navigateFallbackAllowlist: [/^\//]
      },
      includeAssets: ['favicon.ico', 'icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Sahayak AI Teaching Assistant',
        short_name: 'Sahayak',
        description: 'AI-powered teaching assistant for school teachers',
        theme_color: '#6366f1',
        background_color: '#ffffff',
        display: 'standalone',
        icons: [
          {
            src: 'icon.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable'
          }
        ]
      }
    })
  ],
}))
