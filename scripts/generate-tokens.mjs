import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateTokensDts } from '../dist/tokens.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'src/theme/tokens.d.ts');
writeFileSync(out, generateTokensDts());
console.log(`wrote ${out}`);
