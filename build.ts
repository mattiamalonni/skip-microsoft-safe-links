import { cp, rm } from 'node:fs/promises';

import { build } from 'esbuild';

await rm('dist', { recursive: true, force: true });

await build({
  entryPoints: ['src/background.ts', 'src/content.ts', 'src/popup.ts'],
  format: 'esm',
  outdir: 'dist',
  bundle: true,
  minify: true,
  target: 'chrome123',
});

await Promise.all(
  ['manifest.json', 'popup.html', 'popup.css', '_locales'].map((file) =>
    cp(`src/${file}`, `dist/${file}`, { recursive: true }),
  ),
);
await cp('src/icons', 'dist/icons', {
  recursive: true,
  filter: (source) => !source.endsWith('.svg'),
});

console.log('The extension is in the dist folder');
