import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Mirrors the Vercel rewrite in vercel.json: forwards /api/* to the
    // local backend so `npm run dev` behaves the same way production
    // does (same-origin API calls, so the auth cookie isn't "third-party").
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
})
