import { defineConfig } from 'vitest/config';

// Root-level runner for both workspaces. Server tests live in server/test so
// they never land in server/dist; web tests can sit next to their components.
// Dynamic import(): root package.json stays CommonJS (for scripts/setup.js),
// while @mdx-js/rollup v3 is ESM-only.
export default defineConfig(async () => {
  const { default: mdx } = await import('@mdx-js/rollup');
  return {
    plugins: [{ enforce: 'pre', ...mdx() }],
    test: {
      include: ['server/test/**/*.test.ts', 'web/src/**/*.test.{ts,tsx}'],
      // Node by default; the few component tests opt into jsdom with a
      // `// @vitest-environment happy-dom` pragma at the top of the file.
      environment: 'node',
    },
  };
});
