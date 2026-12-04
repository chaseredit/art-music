import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // GitHub Pages sayt /art-music/ ichida ochiladi — workflow BASE_PATH ni beradi
  base: process.env.BASE_PATH || '/',
  server: { port: 5174, strictPort: true },
})
