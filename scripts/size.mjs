// The size of the engine itself: dist/index.js bundled and minified, then gzipped. No limit until M4.
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const { outputFiles } = await build({
  entryPoints: ['dist/index.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  platform: 'neutral',
  write: false,
  outfile: 'out.js',
});
const code = outputFiles[0].contents;
console.log(`@brishstack/css engine: ${code.length} bytes minified, ${gzipSync(code, { level: 9 }).length} bytes gzip`);
