import { cp, rm } from 'node:fs/promises';

import { build } from 'esbuild';

await rm('dist', { recursive: true, force: true });

await build({
  entryPoints: ['src/content.ts'],
  outdir: 'dist',
  bundle: true,
  minify: true,
  target: 'chrome120',
});

await cp('src/manifest.json', 'dist/manifest.json');
await cp('src/icons', 'dist/icons', {
  recursive: true,
  filter: (source) => !source.endsWith('.svg'),
});

console.log('The extension is in the dist folder');
