import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BASE } from '../src/base.js';
import { compile, escapeClass } from '../src/index.js';

const IMPORT = '@import "@brishstack/css";';
const run = (candidates: string[], css = IMPORT, minify = false) => compile(css, { candidates, minify });

/** The prelude of every `{` that opens a style rule must be followed by `}` before any other `{`. */
function nestedStyleRule(css: string): string | null {
  const re = /(^|[{};])\s*([^{};]*)\{([^{}]*)([{}])/g;
  for (let m = re.exec(css); m; m = re.exec(css)) {
    if (!(m[2] as string).trim().startsWith('@') && m[4] === '{') return m[0];
    re.lastIndex = m.index + (m[1] as string).length + 1;
  }
  return null;
}

describe('compile', () => {
  it('starts with the layer order', () => {
    expect(run(['p-4']).css.startsWith('@layer bs.base, bs.theme, bs.components, bs.utilities;')).toBe(true);
  });

  it('puts a longhand after its shorthand', () => {
    const { css, classes } = run(['px-2', 'p-4']);
    expect(css.indexOf('.p-4 {')).toBeGreaterThan(0);
    expect(css.indexOf('.px-2 {')).toBeGreaterThan(css.indexOf('.p-4 {'));
    expect(classes).toEqual(['p-4', 'px-2']);
  });

  it('is deterministic over order and duplicates', () => {
    const a = run(['p-4', 'px-2', 'md:hover:p-1', 'shadow-md', 'font-bold']).css;
    const b = run(['font-bold', 'shadow-md', 'px-2', 'md:hover:p-1', 'p-4', 'px-2', 'p-4']).css;
    expect(b).toBe(a);
  });

  it('sorts plain rules first, then by variant order', () => {
    const { css } = run(['md:p-1', 'p-2', 'sm:p-3', 'md:hover:p-1', 'hover:p-1']);
    const at = (s: string) => css.indexOf(s);
    expect(at('.p-2 {')).toBeGreaterThan(0);
    expect(at('.hover\\:p-1:hover')).toBeGreaterThan(at('.p-2 {'));
    expect(at('@media (width >= 40rem)')).toBeGreaterThan(at('.hover\\:p-1:hover'));
    expect(at('@media (width >= 48rem)')).toBeGreaterThan(at('.sm\\:p-3'));
    expect(at('.md\\:hover\\:p-1:hover')).toBeGreaterThan(at('.md\\:p-1 {'));
  });

  it('wraps hover in its media query, as nested at-rules', () => {
    const { css } = run(['md:hover:p-1'], IMPORT, true);
    expect(css).toContain(
      '@media (width >= 48rem){@media (hover: hover){.md\\:hover\\:p-1:hover{padding:var(--spacing)}}}',
    );
  });

  it('rejects an unknown class with a warning', () => {
    const r = run(['p-foo']);
    expect(r.warnings).toEqual(['Unknown class "p-foo"']);
    expect(r.classes).toEqual([]);
    expect(r.css).not.toContain('p-foo');
  });

  it.each(['p-', 'p-foo', 'hover:', '-', '[', 'bg-red-500/', 'md:', 'w-[', 'foo:p-1', '[&_p]:p-1'])(
    'warns on %s without throwing',
    (raw) => {
      const r = run([raw, 'p-1']);
      expect(r.warnings).toEqual([`Unknown class "${raw}"`]);
      expect(r.classes).toEqual(['p-1']);
    },
  );

  it('emits only the theme variables used', () => {
    const { css } = run(['p-4']);
    expect(css).toMatch(/@layer bs\.theme \{\n {2}:root, :host \{\n[^}]* {4}--spacing: 0\.25rem;\n/);
    expect(css).not.toContain('--radius-lg');
  });

  it('applies @theme overrides, and only emits the used ones', () => {
    const { css } = run(
      ['p-4', 'bg-brand'],
      `${IMPORT}\n@theme {\n  --spacing: 0.5rem;\n  --color-brand: #f00; /* ours */\n  --color-unused: #0f0;\n}`,
    );
    expect(css).toContain('--spacing: 0.5rem;');
    expect(css).not.toContain('--spacing: 0.25rem');
    expect(css).toContain('--color-brand: #f00;');
    expect(css).not.toContain('--color-unused');
    expect(css).toMatch(/\.bg-brand \{\n\s+background-color: var\(--color-brand\);/);
  });

  it.each([IMPORT, "@import '@brishstack/css';", '@import url(@brishstack/css);', '@import url("@brishstack/css");'])(
    'reads %s',
    (entry) => {
      expect(run(['p-4'], entry).css).toContain('.p-4 {');
    },
  );

  it('generates nothing without the import, and passes other rules through after the layers', () => {
    expect(run(['p-4'], '').css).toBe('');
    const tail = '@font-face { font-family: "a{b}"; src: url(a.woff2); }\n.card { color: red; }';
    const { css } = run(['p-4'], `/* x */ ${IMPORT}\n${tail}`);
    expect(css.endsWith(`\n${tail}\n`)).toBe(true);
    expect(css.indexOf('.card')).toBeGreaterThan(css.indexOf('.p-4'));
  });

  it('writes the preflight and the @property rules used into bs.base, once each', () => {
    const { css } = run(['shadow-md', 'shadow-lg', 'before:p-1', 'font-bold']);
    const base = css.slice(css.indexOf('@layer bs.base {'), css.indexOf('@layer bs.theme'));
    expect(base).toContain('box-sizing: border-box');
    for (const name of ['--bs-shadow', '--bs-ring-offset-width', '--bs-content', '--bs-font-weight'])
      expect(base.split(`@property ${name} {`).length).toBe(2);
    expect(base).toContain('@supports');
    expect(css).not.toContain('@property --bs-leading');
  });

  it('minifies to one line without double spaces', () => {
    const { css } = run(['p-4', 'md:hover:p-1', 'shadow-md', 'before:p-1'], IMPORT, true);
    expect(css).not.toContain('\n');
    expect(css).not.toContain('  ');
    expect(css.startsWith('@layer bs.base,bs.theme,bs.components,bs.utilities;')).toBe(true);
  });

  it('never nests a style rule', () => {
    for (const minify of [false, true]) {
      const { css } = run(['p-4', 'md:hover:p-1', 'hover:p-1', 'shadow-md', 'before:p-1', 'dark:p-2'], IMPORT, minify);
      expect(nestedStyleRule(css)).toBeNull();
    }
    expect(nestedStyleRule('.a { .b { color: red } }')).not.toBeNull();
  });

  it('marks important declarations', () => {
    expect(run(['p-4!']).css).toContain('padding: calc(var(--spacing) * 4) !important;');
  });

  it('keeps src/base.css and the bundled string in step', () => {
    expect(BASE).toBe(readFileSync(new URL('../src/base.css', import.meta.url), 'utf8'));
  });
});

describe('escapeClass', () => {
  it.each([
    ['w-1/2', 'w-1\\/2'],
    ['md:hover:p-4', 'md\\:hover\\:p-4'],
    ['w-[37px]', 'w-\\[37px\\]'],
    ['2xl:p-1', '\\32 xl\\:p-1'],
    ['-mt-2', '-mt-2'],
    ['-2', '-\\32 '],
    ['-', '\\-'],
    ['p-0.5', 'p-0\\.5'],
    ['a\0b', 'a�b'],
    ['a\x01\x7f', 'a\\1 \\7f '],
    ['é_A-z', 'é_A-z'],
  ])('%s', (raw, out) => {
    expect(escapeClass(raw)).toBe(out);
  });
});
