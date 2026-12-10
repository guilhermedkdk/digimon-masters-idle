import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  server: {
    // Same origin as in production, where nginx forwards /api to the server. The string shorthand
    // would rewrite Host, and the server refuses a change whose Origin and Host disagree.
    proxy: {
      '/api': { target: 'http://127.0.0.1:3000', changeOrigin: false },
    },
  },
  test: {
    environment: 'jsdom',
    // Lets Testing Library unmount every render after each test.
    globals: true,
  },
})
