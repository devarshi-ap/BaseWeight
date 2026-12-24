import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(),],

  // Setup Vite proxies to let local frontend dev server quietly forward API requests to backend server, bypassing CORS errors during development
  // frontend runs on localhost:5173 vs. backend on localhost:8080 (port mismatch, so browser treats them as diff origins and throws CORS error)
  server: {
    proxy: {
      '/api': { target: 'http://localhost:8080', xfwd: true },
      '/oauth2': { target: 'http://localhost:8080', xfwd: true },
      '/login/oauth2': { target: 'http://localhost:8080', xfwd: true },
    },
  },

  test: {
    environment: 'jsdom',
    globals: true
  },
})
