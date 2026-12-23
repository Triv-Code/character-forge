import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config' // Vite's defineConfig, plus the `test` options

export default defineConfig({
  plugins: [react()],
  test: {
    // A simulated browser DOM, so component tests can render without a real browser.
    environment: 'jsdom',
    setupFiles: ['./src/testSetup.ts'],
  },
})
