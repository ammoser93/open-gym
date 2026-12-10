import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const backend = process.env.API_TARGET || 'http://127.0.0.1:8080'

export default defineConfig({
  plugins: [react()],
  envDir: '..',
  base: './',
  server: {
    proxy: {
      '/api': { target: backend, changeOrigin: true },
      '/img': { target: backend, changeOrigin: true },
      '/gif': { target: backend, changeOrigin: true }
    }
  },
  build: { chunkSizeWarningLimit: 1500 }
})
