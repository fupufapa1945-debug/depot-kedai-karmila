import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // Mengizinkan akses dari HP / perangkat lain di Wi-Fi yang sama
    port: 5173
  }
})