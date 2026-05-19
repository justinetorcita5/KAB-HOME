import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { qrcode } from 'vite-plugin-qrcode'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    qrcode()
  ],
  server: {
    host: true, // Allow external access if needed
    proxy: {
      '/api': {
        target: 'http://127.0.0.1/kab-home-109-project-final',
        changeOrigin: true,
      },
      '/backend': {
        target: 'http://127.0.0.1/kab-home-109-project-practice',
        changeOrigin: true,
      },
      '/assets': {
        target: 'http://127.0.0.1/kab-home-109-project-practice',
        changeOrigin: true,
      },
    },
  },
})
