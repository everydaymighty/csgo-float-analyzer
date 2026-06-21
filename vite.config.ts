import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/steam-api': {
        target: 'https://steamcommunity.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/steam-api/, ''),
      },
      '/csfloat-api': {
        target: 'https://csfloat.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/csfloat-api/, ''),
      },
      '/steam-web-api': {
        target: 'https://api.steampowered.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/steam-web-api/, ''),
      },
      '/float-lookup-api': {
        target: 'https://api.csgofloat.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/float-lookup-api/, ''),
      },
    },
  },
})
