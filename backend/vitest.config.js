import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.test.js'],
    testTimeout: 15000,
    hookTimeout: 15000,
    clearMocks: true,
    restoreMocks: true,

    // This machine has limited free RAM (~450 MB observed). Vitest's default
    // worker pool exhausts it and Node dies with
    // "NewSpace::EnsureCurrentCapacity Allocation failed".
    // A single fork keeps the suite reliable; revisit if CI has more headroom.
    pool: 'forks',
    fileParallelism: false,
    poolOptions: {
      forks: { singleFork: true, minForks: 1, maxForks: 1 },
    },

    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.js'],
      exclude: ['src/config/env.js'],
    },
  },
});
