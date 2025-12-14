import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true, // Makes describe, it, expect, and vi globally available
    environment: 'jsdom', // Simulates the browser environment
    setupFiles: './src/setupTests.js', // (Optional but good practice for extending matchers)
  },
})
