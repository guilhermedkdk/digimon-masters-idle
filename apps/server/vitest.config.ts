import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // Every test boots its own PGlite and runs the migrations, which is slow under a parallel run.
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
})
