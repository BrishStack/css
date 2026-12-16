import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { __unstable__loadDesignSystem } from '../../node_modules/tailwindcss/dist/lib.mjs';

const twRoot = join(dirname(fileURLToPath(import.meta.url)), '../../node_modules/tailwindcss');
const read = (id: string) => readFileSync(join(twRoot, id.replace(/^tailwindcss\/?/, '') || 'index.css'), 'utf8');

const ds = await __unstable__loadDesignSystem(read('index.css'), {
  base: twRoot,
  loadStylesheet: async (id: string, base: string) => ({ path: id, base, content: read(id) }),
});
const classes: string[] = ds.getClassList().map(([c]) => c);
const variants: string[] = ds.getVariants().map((v) => v.name);

/** Every class in Tailwind 4.3.5's own class list. */
export const tailwindClasses = (): string[] => classes;
/** Every variant name Tailwind 4.3.5 lists. */
export const tailwindVariants = (): string[] => variants;
