import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Dev proxy: the portal calls relative paths (VITE_API_BASE_URL=""), which Vite
    // forwards to the Salary Packaging API. Keeps browser calls same-origin (no CORS)
    // and is the single switch point for mock vs live (change the target below).
    proxy: {
      '/card-transactions': { target: 'http://localhost:4010', changeOrigin: true },
      '/employee-entitlements': { target: 'http://localhost:4010', changeOrigin: true },
    },
  },
})
