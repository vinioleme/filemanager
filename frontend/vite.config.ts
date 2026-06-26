import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        // Inside Docker the backend service is reachable via its service name.
        // Outside Docker (local dev) it falls back to localhost.
        target: process.env.VITE_BACKEND_URL ?? 'http://localhost:5001',
        changeOrigin: true,
        // Strip /api prefix — Flask routes are registered as /auth/*, /files/*
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
