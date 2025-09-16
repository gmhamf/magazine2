import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: '/magazine2/',   // مهم! نفس اسم الريبو بالضبط
  server: {
    port: 5173,
    host: true
  }
})
