import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// MapLibre 6 carga su worker como módulo aparte: sin preempaquetar para que Vite no rompa su ruta
export default defineConfig({
  plugins: [react()],
  optimizeDeps: { exclude: ['maplibre-gl'] },
  build: { chunkSizeWarningLimit: 1500 },
})
