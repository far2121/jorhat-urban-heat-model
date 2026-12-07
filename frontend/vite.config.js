import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  define: {
    CESIUM_BASE_URL: JSON.stringify('/cesium/')
  },
  server: {
    // Forward API calls to the FastAPI backend so the browser sees one origin (no CORS issues).
    proxy: {
      '/api': 'http://127.0.0.1:8001'
    }
  }
})
