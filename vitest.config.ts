import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

const r = (p: string) => fileURLToPath(new URL(p, import.meta.url))

const alias = {
  '@/': r('./src/'),
  '@content/': r('./content/'),
  // `server-only` throws outside the React server runtime; tests import server modules directly.
  'server-only': r('./tests/stubs/server-only.ts'),
}

export default defineConfig({
  resolve: { alias },
  test: {
    projects: [
      {
        resolve: { alias },
        test: { name: 'unit', environment: 'node', include: ['tests/unit/**/*.test.ts'], env: { TZ: 'UTC' } },
      },
      {
        // Runs against a real, disposable Postgres database: TEST_DATABASE_URL (it is migrated and truncated).
        resolve: { alias },
        test: {
          name: 'integration',
          environment: 'node',
          include: ['tests/integration/**/*.test.ts'],
          globalSetup: ['tests/integration/setup.ts'],
          env: { DATABASE_URL: process.env.TEST_DATABASE_URL ?? '', NODE_ENV: 'test', AUTH_SECRET: 'integration-test-secret-0123456789abcdef' },
          fileParallelism: false,
          testTimeout: 20_000,
        },
      },
    ],
  },
})
