import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { compile } from '../src/compile.js';
import { defaultTheme } from '../src/theme/defaults.js';
import { Theme } from '../src/theme/theme.js';

const hues =
  'chili clay mango turmeric moss leaf jade lagoon river cobalt dusk iris plum orchid lotus ash steel heather sage sand'.split(
    ' ',
  );
const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];

describe('defaultTheme', () => {
  it('has the numeric scales', () => {
    const g = (n: string) => defaultTheme.get(n);
    expect(g('--spacing')).toBe('0.25rem');
    expect(g('--breakpoint-md')).toBe('48rem');
    expect(g('--text-sm')).toBe('0.875rem');
    expect(g('--text-sm--line-height')).toBe('calc(1.25 / 0.875)');
    expect(g('--radius-lg')).toBe('0.5rem');
    expect(g('--shadow-md')).toBe('0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)');
    expect(g('--font-weight-bold')).toBe('700');
  });

  it('has black, white and 20 hues of 11 steps, colours first', () => {
    expect(defaultTheme.get('--color-black')).toBe('#000');
    expect(defaultTheme.get('--color-white')).toBe('#fff');
    const keys = [...defaultTheme.keys()];
    expect(keys.slice(0, 2)).toEqual(['--color-black', '--color-white']);
    expect(keys.slice(2, 2 + hues.length * 11)).toEqual(hues.flatMap((h) => steps.map((s) => `--color-${h}-${s}`)));
  });

  it('uses well-formed oklch values with lightness falling by step', () => {
    for (const h of hues) {
      let prev = Infinity;
      for (const s of steps) {
        const v = defaultTheme.get(`--color-${h}-${s}`) as string;
        expect(v).toMatch(/^oklch\(\d+(\.\d+)?% \d(\.\d+)? \d+(\.\d+)?\)$/);
        const l = Number.parseFloat(v.slice(6));
        expect(l).toBeLessThan(prev);
        prev = l;
      }
    }
  });

  it('shares no colour name or value with Tailwind', () => {
    const css = readFileSync('node_modules/tailwindcss/theme.css', 'utf8');
    const values = [...defaultTheme.values()];
    let n = 0;
    for (const m of css.matchAll(/(--color-[\w-]+):\s*([^;]+);/g)) {
      if (m[1] === '--color-black' || m[1] === '--color-white') continue; // fixed by the brief
      n++;
      expect(defaultTheme.has(m[1] as string)).toBe(false);
      expect(values).not.toContain((m[2] as string).trim());
    }
    expect(n).toBeGreaterThan(200);
  });
});

describe('Theme', () => {
  it('resolves to var() without marking use', () => {
    const t = new Theme(defaultTheme);
    expect(t.resolve(['--radius'], 'lg')).toBe('var(--radius-lg)');
    expect(t.resolve(['--radius'], 'nope')).toBeUndefined();
  });

  it('resolveValue returns the raw value', () => {
    const t = new Theme(defaultTheme);
    expect(t.resolveValue(['--missing', '--radius'], 'lg')).toBe('0.5rem');
  });

  it('used reads var() names, follows them through values, and keeps theme order', () => {
    const t = new Theme(defaultTheme).extend([
      ['--color-brand', 'var(--color-white)'],
      ['--spacing', '0.5rem'],
    ]);
    expect(t.used('a: var(--color-brand); b: calc(var( --spacing) * 2); c: var(--missing, var(--radius-lg))')).toEqual([
      ['--color-white', '#fff'],
      ['--spacing', '0.5rem'],
      ['--radius-lg', '0.5rem'],
      ['--color-brand', 'var(--color-white)'],
    ]);
    expect(t.get('--spacing')).toBe('0.5rem');
  });

  it('used stops on a cycle', () => {
    const t = new Theme([
      ['--a', 'var(--b)'],
      ['--b', 'var(--a)'],
      ['--c', '1px'],
    ]);
    expect(t.used('var(--a)')).toEqual([
      ['--a', 'var(--b)'],
      ['--b', 'var(--a)'],
    ]);
  });

  it('extend leaves the original untouched', () => {
    const base = new Theme(defaultTheme);
    base.extend([['--spacing', '1rem']]);
    expect(base.get('--spacing')).toBe('0.25rem');
  });
});

describe('Theme lookups that miss', () => {
  const theme = new Theme([['--color-red', '#f00']]);
  it('returns undefined, and an unknown name is never used', () => {
    expect(theme.resolve(['--color'], 'blue')).toBeUndefined();
    expect(theme.resolveValue(['--color'], 'blue')).toBeUndefined();
    expect(theme.used('var(--color-blue)')).toEqual([]);
  });
  it('resolves a known value', () => {
    expect(theme.resolveValue(['--color'], 'red')).toBe('#f00');
    expect(theme.used('var(--color-red)')).toEqual([['--color-red', '#f00']]);
  });
});

describe('theme values in the output', () => {
  const entry =
    '@import "@brishstack/css";\n@theme { --color-paper: #fafafa; --color-inkish: #111; --color-deep: #222; }\n';
  const run = (css: string) => compile(entry + css, { candidates: [] });

  it('writes the values that @base, plain rules and theme scopes read', () => {
    expect(run('@base { body { background: var(--color-paper); } }').css).toContain('--color-paper: #fafafa');
    expect(run('.x { @media print { color: var(--color-inkish); } }').css).toContain('--color-inkish: #111');
    expect(run('@theme dark { --color-paper: var(--color-deep); }').css).toContain('--color-deep: #222');
    expect(run('').css).not.toContain('--color-paper');
  });

  it('follows the system with a media query as the scope, unless the page chose light or dark', () => {
    const { css, warnings } = run('@theme (prefers-color-scheme: dark) { --color-paper: #000; }');
    expect(warnings).toEqual([]);
    expect(css).toMatch(
      /@layer bs\.theme \{[\s\S]*@media \(prefers-color-scheme: dark\) \{\s*:root:where\(:not\(\.light, \.dark\)\) \{\s*--color-paper: #000;/,
    );
  });

  it('gives a light part of a dark page the final light values, those of an app after a library included', () => {
    const { css } = run(
      '@theme { --color-paper: #fafafa; }\n@theme dark { --color-paper: #000; }\n@theme { --color-paper: #ffe; }\n.x { color: var(--color-paper); }',
    );
    const [light, dark] = [css.indexOf('.light {'), css.indexOf('.dark {')];
    expect(css.slice(light, css.indexOf('}', light))).toMatch(/^\.light \{\s*--color-paper: #ffe;\s*$/);
    expect(light).toBeLessThan(dark);
    expect(run('.x { color: red; }').css).not.toContain('.light {');
  });
});
