import { defineConfig } from 'vitest/config'

// Each workspace is its own test project: the rules tests run in plain Node, the web tests in
// a simulated DOM (set in apps/web/vite.config.ts).
export default defineConfig({
  test: { projects: ['packages/*', 'apps/*'] },
})
