import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: ['src/main.ts', 'src/allowlist.ts'],
  format: ['esm'],
  platform: 'node',
  target: 'node24',
  // Workspace packages ship TypeScript source, so the server bundles them; npm dependencies stay
  // external and are installed in the image (docs/DECISIONS.md).
  deps: {
    alwaysBundle: [/^@dmi\//],
  },
})
