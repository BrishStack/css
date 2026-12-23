import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { bx, compile } from '../src/index.js';
import { tailwindColors } from '../src/theme/tailwind-colors.js';
import { tokenNames } from '../src/tokens.js';

const IMPORT = '@import "@brishstack/css";';
const PRESET = '@import "@brishstack/css/presets/tailwind-colors.css";';

describe('the Tailwind colour preset', () => {
  it("holds exactly Tailwind's values, in the engine and in the published stylesheet", () => {
    const read = (path: string) =>
      [...readFileSync(path, 'utf8').matchAll(/(--color-[\w-]+-\d+):\s*([^;]+);/g)].map((m) => [m[1], m[2]?.trim()]);
    const tailwind = read('node_modules/tailwindcss/theme.css');
    expect(tailwind).toHaveLength(286);
    expect(Object.fromEntries(tailwindColors)).toEqual(Object.fromEntries(tailwind));
    expect(Object.fromEntries(read('src/presets/tailwind-colors.css'))).toEqual(Object.fromEntries(tailwind));
  });

  it.each([
    ['after the entry', `${IMPORT}\n${PRESET}`],
    ['before it', `${PRESET}\n${IMPORT}`],
    ['with url()', `${IMPORT}\n@import url("@brishstack/css/presets/tailwind-colors.css");`],
  ])('adds the colours when imported %s, and leaves no import behind', (_, css) => {
    const r = compile(css, { candidates: ['bg-blue-600', 'bg-cobalt-600'] });
    expect(r.warnings).toEqual([]);
    expect(r.css).toContain('--color-blue-600: oklch(54.6% 0.245 262.881);');
    expect(r.css).toContain('.bg-cobalt-600');
    expect(r.css).not.toContain('@import');
  });

  it("lets the user's own @theme win", () => {
    const r = compile(`@theme { --color-blue-600: #00f; }\n${IMPORT}\n${PRESET}`, { candidates: ['bg-blue-600'] });
    expect(r.css).toContain('--color-blue-600: #00f;');
  });

  it('leaves the import alone in a stylesheet that is not ours', () => {
    expect(compile(`@import url(a.css);\n${PRESET}\n.a{b:c}`).css).toBe(`@import url(a.css);\n${PRESET}\n.a{b:c}\n`);
  });

  it('adds its names to the typed tokens', () => {
    expect(tokenNames()).not.toContain('--color-blue-600');
    expect(tokenNames(`${IMPORT}${PRESET}`)).toContain('--color-blue-600');
  });
});

describe('Tailwind colours without the preset', () => {
  it.each(['bg-blue-600', 'text-red-500/50', 'hover:border-zinc-200', 'from-mauve-950'])('%s says what to add', (c) => {
    const { classes, warnings } = compile(IMPORT, { candidates: [c] });
    expect(classes).toEqual([]);
    expect(warnings).toEqual([`Unknown class "${c}" (a Tailwind colour: add ${PRESET})`]);
  });

  it('gives no such advice when the class is wrong for another reason', () => {
    const advice = (css: string, c: string) =>
      compile(css, { candidates: [c] })
        .warnings.join()
        .includes('Tailwind');
    expect(advice(IMPORT, 'bg-blue-650')).toBe(false);
    expect(advice(IMPORT, 'foo-blue-600')).toBe(false);
    expect(advice(`${IMPORT}${PRESET}`, 'bg-blue-600/foo')).toBe(false);
  });

  it('still merges in bx(), which cannot see the stylesheet', () => {
    expect(bx('bg-red-500', 'bg-blue-500')).toBe('bg-blue-500');
    expect(bx('text-sm text-red-500', 'text-cobalt-500')).toBe('text-sm text-cobalt-500');
  });
});
