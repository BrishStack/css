import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { compile as twCompile } from 'tailwindcss';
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
  it('writes an arbitrary --bs-sort property like any custom property', () => {
    const { css, classes } = run(['[--bs-sort:color]']);
    expect(classes).toEqual(['[--bs-sort:color]']);
    expect(css).toContain('--bs-sort: color;');
  });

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

  it.each(['p-', 'p-foo', 'hover:', '-', '[', 'bg-chili-500/', 'md:', 'w-[', 'foo:p-1', '[&_}p]:p-1'])(
    'warns on %s without throwing',
    (raw) => {
      const r = run([raw, 'p-1']);
      expect(r.warnings).toEqual([`Unknown class "${raw}"`]);
      expect(r.classes).toEqual(['p-1']);
    },
  );

  // a lookup by name must not reach Object.prototype, whose members would print as `function Object() { … }`
  it.each(['text-constructor', 'bg-linear-constructor', 'bg-toString', 'from-__proto__'])('rejects %s', (raw) => {
    const r = run([raw]);
    expect(r.warnings).toEqual([`Unknown class "${raw}"`]);
    expect(r.css).not.toContain('native code');
  });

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

  it('keeps @charset and @import without the entry import', () => {
    const r = compile('@charset "utf-8";\n@import url(a.css);\n.a{color:red}', { candidates: ['p-4'] });
    expect(r.css).toBe('@charset "utf-8";\n@import url(a.css);\n.a{color:red}\n');
    expect(r.warnings).toEqual([]);
  });

  it('warns on a @theme without the entry import', () => {
    const r = run(['p-4'], '@theme { --spacing: 1rem; }\n.a{color:red}');
    expect(r.warnings).toEqual(['@theme needs @import "@brishstack/css"']);
    expect(r.css).toBe('.a{color:red}\n');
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
      const { css } = run(
        [
          'p-4',
          'md:hover:p-1',
          'hover:p-1',
          'shadow-md',
          'before:p-1',
          'dark:p-2',
          'outline-hidden',
          'hover:space-x-4',
        ],
        IMPORT,
        minify,
      );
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

const twRoot = resolve('node_modules/tailwindcss');
const loadStylesheet = async (id: string, base: string) => {
  const path = id === 'tailwindcss' ? join(twRoot, 'index.css') : resolve(base, id);
  return { path, base: dirname(path), content: readFileSync(path, 'utf8') };
};

/** The classes, in the order their first rule appears in the css. */
function ruleOrder(css: string, classes: string[]): string[] {
  const at = (raw: string) => {
    const sel = `.${escapeClass(raw)}`;
    const hits = [' ', '{', ':', ','].map((end) => css.indexOf(sel + end)).filter((i) => i >= 0);
    expect(hits.length, raw).toBeGreaterThan(0);
    return Math.min(...hits);
  };
  return [...classes].sort((a, b) => at(a) - at(b));
}

describe('rule order matches Tailwind 4.3.5', () => {
  it.each([
    // Tailwind compares sorted property indexes, and puts more properties first
    'rounded-t-lg rounded-tl-none',
    'rounded-lg rounded-tl-sm rounded-t-md',
    'w-4 size-8',
    'h-full size-4',
    'size-4 w-2 h-3',
    // variants as a bitmask: a superset sorts after its subset
    'dark:bg-white md:dark:bg-black',
    'sm:dark:p-1 dark:p-2',
    'hover:md:p-2 md:p-4',
    // numbers in the class name compare as numbers
    'p-10 p-4 p-2.5',
    'p-4 px-2 pt-1',
    'm-2 mx-auto',
    'rounded rounded-t-lg',
    'border border-2 border-t-4',
    'text-sm font-bold leading-6',
    'inset-0 top-2',
    'w-full max-w-lg',
    'flex flex-col',
    'sm:p-1 md:p-2 lg:p-3 max-md:p-4 hover:p-5 dark:p-6',
    'shadow-md p-1 before:p-1 before:m-1 opacity-50',
  ])('%s', async (set) => {
    const classes = set.split(' ');
    const tw = (await twCompile('@import "tailwindcss";', { loadStylesheet, base: twRoot })).build(classes);
    const { css, warnings } = run([...classes].reverse());
    expect(warnings).toEqual([]);
    expect(ruleOrder(css, classes)).toEqual(ruleOrder(tw, classes));
  });

  it('lets size-4 w-2 end with width 8px: w-2 comes last', () => {
    const { css } = run(['w-2', 'size-4']);
    expect(css.indexOf('.w-2 {')).toBeGreaterThan(css.indexOf('.size-4 {'));
  });
});

describe('at-rule blocks', () => {
  it('merges adjacent rules under the same at-rules', () => {
    const { css } = run(['md:p-1', 'md:m-2', 'md:hover:p-1', 'md:hover:m-1', 'p-2'], IMPORT, true);
    expect(css.split('@media (width >= 48rem)').length - 1).toBe(2);
    expect(css).toContain('@media (width >= 48rem){.md\\:m-2{');
    expect(css).toContain('@media (width >= 48rem){@media (hover: hover){.md\\:hover\\:m-1:hover{');
    expect(nestedStyleRule(css)).toBeNull();
  });

  it('hoists @charset and other @imports above the layers, in their order', () => {
    const { css } = run(['p-4'], `@charset "utf-8";\n${IMPORT}\n@import url(fonts.css);\n.a { color: red; }`);
    expect(css.startsWith('@charset "utf-8";\n@import url(fonts.css);\n@layer bs.base, ')).toBe(true);
    expect(css.endsWith('\n.a { color: red; }\n')).toBe(true);
  });

  it('warns on a @theme that is not at the top level, and drops it', () => {
    const { css, warnings } = run(
      ['p-4'],
      `${IMPORT}\n@media print { .a { color: red; } @theme { --spacing: 1rem; } }`,
    );
    expect(warnings).toEqual(['@theme must be at the top level']);
    expect(css).not.toContain('@theme');
    expect(css).not.toContain('--spacing: 1rem');
    expect(css).toContain('@media print { .a { color: red; }  }');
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

describe('compile with nothing to build', () => {
  it('takes no options at all, and emits the base and theme only', () => {
    const r = compile(IMPORT);
    expect(r.classes).toEqual([]);
    expect(r.css).toContain('@layer bs.theme');
    expect(r.css).not.toContain('@layer bs.utilities {');
  });
  it('skips empty and unknown candidates', () => {
    const r = run(['', 'not-a-utility', 'flex']);
    expect(r.classes).toEqual(['flex']);
  });
});

/** The variable names in the theme layer, in order. */
const themeVars = (css: string) => {
  const at = css.indexOf('@layer bs.theme {');
  const body = at < 0 ? '' : css.slice(at, css.indexOf('\n}\n', at));
  return [...body.matchAll(/(--[\w-]+):/g)].map((m) => m[1]);
};
const twThemeVars = async (classes: string[], theme = '') => {
  const tw = await twCompile(`@import "tailwindcss";${theme}`, { loadStylesheet, base: twRoot });
  const css = tw.build(classes);
  const at = css.indexOf('@layer theme {');
  return [...css.slice(at, css.indexOf('@layer base {')).matchAll(/(--[\w-]+):/g)].map((m) => m[1] as string);
};

describe('used theme variables', () => {
  const PRESET = '@import "@brishstack/css/presets/tailwind-colors.css";';
  const BRAND = '@theme { --color-brand: var(--color-red-500); }';

  it('follows var() inside a used theme value', () => {
    const vars = themeVars(run(['bg-brand'], `${IMPORT}\n${PRESET}\n${BRAND}`).css);
    expect(vars).toContain('--color-brand');
    expect(vars).toContain('--color-red-500');
  });

  it.each(['bg-chili-500/0.3', 'text-lg/foo'])('a rejected class (%s) emits none of its variables', (raw) => {
    const r = run([raw]);
    expect(r.classes).toEqual([]);
    expect(themeVars(r.css)).toEqual(themeVars(run([]).css));
  });

  it('inset-0 does not emit --spacing, text-lg/7 not --text-lg--line-height', () => {
    expect(themeVars(run(['inset-0']).css)).not.toContain('--spacing');
    expect(themeVars(run(['md:p-4']).css)).not.toContain('--breakpoint-md');
    const vars = themeVars(run(['text-lg/7']).css);
    expect(vars).toContain('--text-lg');
    expect(vars).not.toContain('--text-lg--line-height');
  });

  it('terminates on a cycle', () => {
    const vars = themeVars(
      run(['bg-cyc'], `${IMPORT}\n@theme { --a: var(--b); --b: var(--a); --color-cyc: var(--a); }`).css,
    );
    expect(vars).toEqual(expect.arrayContaining(['--a', '--b', '--color-cyc']));
  });

  it.each([
    [['bg-brand'], BRAND],
    [['inset-0'], ''],
    [['text-lg/7'], ''],
    [['text-lg/foo'], ''],
    [['bg-red-500/0.3'], ''],
    [['p-4', 'bg-red-500/50', 'text-sm', 'font-bold', 'rounded-lg', 'shadow-md'], ''],
  ])('match Tailwind for %j', async (classes, theme) => {
    const ours = themeVars(run(classes, `${IMPORT}\n${PRESET}\n${theme}`).css);
    expect(new Set(ours)).toEqual(new Set(await twThemeVars(classes, theme)));
  });
});

describe('hostile candidates', { timeout: 60_000 }, () => {
  const nested = (n: number) => `w-[${'a'.repeat(n)}${'('.repeat(n)}${')'.repeat(n)}]`;
  const time = (raw: string) => {
    const t = performance.now();
    run([raw, 'p-1']);
    return performance.now() - t;
  };
  // The fastest of 5 runs after a warm-up: interference only ever adds time.
  const fastest = (raw: string) => {
    time(raw);
    return Math.min(...[1, 2, 3, 4, 5].map(() => time(raw)));
  };
  // Time n and 10n units, minus the fixed cost of compiling alone: linear growth gives a ratio near
  // 10, quadratic near 100. The small side must take a few ms, or noise swamps the ratio. Absolute
  // time is no guide on a loaded machine, so only the ratio is asserted, plus a ceiling against a hang.
  it.each([
    ['nested brackets', 15000, (n: number) => nested(n)],
    ['calc()', 3300, (n: number) => `w-[${'calc(1px)'.repeat(n)}]`],
    ['dashes', 300000, (n: number) => `${'a-'.repeat(n)}4`],
    ['url(', 300000, (n: number) => `bg-[${'url('.repeat(n)}]`],
    ['variants', 100000, (n: number) => `${'dark:'.repeat(n)}p-4`],
  ])('grows linearly with %s', (_, n, build) => {
    // A noise spike rarely repeats: pass on the first attempt under 30. Quadratic code fails all 3.
    const ratios: number[] = [];
    for (let attempt = 0; attempt < 3; attempt++) {
      const base = fastest('p-1');
      const s = Math.max(fastest(build(n)) - base, 0.05);
      const l = fastest(build(n * 10)) - base;
      expect(l).toBeLessThan(2000);
      ratios.push(l / s);
      if (l / s < 30) return;
    }
    expect.fail(`growth ratios ${ratios.map((r) => r.toFixed(1)).join(', ')} are all at or above 30`);
  });

  it('rejects 3000 stacked variants with a warning, and still emits the other classes', () => {
    const raw = `${'dark:'.repeat(3000)}p-4`;
    const r = run([raw, 'p-1', 'm-2']);
    expect(r.warnings).toEqual([`Unknown class "${raw}"`]);
    expect(r.classes).toEqual(['m-2', 'p-1']);
  });

  it.each([
    'hover:hover:p-4',
    'md:hover:md:p-4',
    `${'sm: md: lg: xl: 2xl: max-sm: max-md: max-lg: max-xl: max-2xl: dark: hover: focus: active: first: last: odd:'.replaceAll(' ', '')}p-4`,
  ])('rejects %s: a repeated variant, or more than 16', (raw) => {
    expect(run([raw]).warnings).toEqual([`Unknown class "${raw}"`]);
  });

  it('accepts 16 different variants', () => {
    const raw = `${'sm: md: lg: xl: 2xl: max-sm: max-md: max-lg: max-xl: max-2xl: dark: focus: active: first: last: hover:'.replaceAll(' ', '')}p-4`;
    expect(run([raw]).classes).toEqual([raw]);
  });
});

describe('hardening', () => {
  it('reads a backslash escape in @theme as part of the value, so :root closes', () => {
    const { css } = run(['bg-brand'], `${IMPORT}@theme{--color-brand:red\\}}`, true);
    expect(css).toContain(':root,:host{');
    expect(css).toContain('--color-brand:red\\}}');
    // nothing left over: the `}` the escape kept in the value would otherwise pass through as a stray rule
    expect(css.endsWith('@layer bs.utilities{.bg-brand{background-color:var(--color-brand)}}')).toBe(true);
  });

  it('writes </style as <\\/style, whatever its case', () => {
    const { css } = run(
      ['[color:\\</style]'],
      `${IMPORT}\n@theme { --font-sans: "</STYLE>"; }\n.a { content: "</style>"; }`,
    );
    expect(css).not.toMatch(/<\/style/i);
    expect(css).toContain('--font-sans: "<\\/STYLE>";');
    expect(css).toContain('.a { content: "<\\/style>"; }');
    expect(css).toContain('color: \\<\\/style;');
  });

  it("styles the children with Tailwind's selector, flat, the variants on the element itself", () => {
    const { css, classes, warnings } = run([
      'space-x-4',
      'hover:space-x-4',
      'first:space-x-4',
      'md:divide-y',
      'before:space-x-4',
    ]);
    expect(css).toContain(':where(.space-x-4 > :not(:last-child)) {\n    --bs-space-x-reverse: 0;');
    expect(css).toContain('@media (hover: hover) {\n    :where(.hover\\:space-x-4:hover > :not(:last-child)) {');
    expect(css).toContain(':where(.first\\:space-x-4:first-child > :not(:last-child)) {');
    expect(css).toContain('@media (width >= 48rem) {\n    :where(.md\\:divide-y > :not(:last-child)) {');
    // a pseudo-element has no children: Tailwind's nested rule under ::before matches nothing
    expect(classes).not.toContain('before:space-x-4');
    expect(warnings).toEqual(['Unknown class "before:space-x-4"']);
  });

  it('gives select the arrow of the browser back where the system chooses the colours', () => {
    const { css } = compile('@import "@brishstack/css";', { candidates: ['select'] });
    expect(css).toMatch(/@media \(forced-colors: active\) \{\s*\.select \{\s*appearance: auto;/);
  });

  it('keeps what stands before a class when it says what was meant', () => {
    const { warnings } = compile('@import "@brishstack/css";', { candidates: ['md:hover:flexx'] });
    expect(warnings).toEqual(['Unknown class "md:hover:flexx" (did you mean "md:hover:flex"?)']);
  });

  it("writes outline-hidden's forced-colors fallback in a copy of its rule, right after it", () => {
    const { css } = run(['outline-hidden!', 'md:outline-hidden', 'md:outline-offset-4']);
    const at = '@media (forced-colors: active) {';
    expect(css).toContain(
      `.outline-hidden\\! {\n    --bs-outline-style: none !important;\n    outline-style: none !important;\n  }\n  ${at}\n    .outline-hidden\\! {\n      outline: 2px solid transparent !important;`,
    );
    // under the same at-rules as its rule, before the next rule there
    const md = css.slice(css.indexOf('@media (width >= 48rem)'));
    expect(md.indexOf('.md\\:outline-hidden {')).toBeLessThan(md.indexOf(at));
    expect(md.indexOf(at)).toBeLessThan(md.indexOf('.md\\:outline-offset-4 {'));
    expect(md.match(/@media \(width >= 48rem\)/g)).toHaveLength(1);
  });
});

/**
 * Each style rule of a layer, in source order, as `conditions | selector | declarations`. A rule nested in another
 * (Tailwind's `@media` inside `.container`) reads as its own rule, under its parent's selector and one more condition.
 */
function flatRules(css: string, layer: string): string[] {
  const out: (string | null)[] = [];
  const stack: { head: string; slot: number; decls: string[] }[] = [];
  const body = css.slice(css.indexOf(`@layer ${layer} {`));
  for (const [, open, decl] of body.matchAll(/([^{};]+)\{|([^{};]+);|\}/g)) {
    if (open !== undefined) {
      stack.push({ head: open.trim().replace(/\s+/g, ' '), slot: out.length, decls: [] });
      out.push(null);
    } else if (decl !== undefined) stack.at(-1)?.decls.push(decl.trim());
    else {
      const frame = stack.pop();
      if (!frame || !stack.length) break; // the layer itself closed
      const heads = [...stack.slice(1), frame].map((f) => f.head);
      const selector = heads.filter((h) => !h.startsWith('@')).at(-1);
      if (frame.decls.length)
        out[frame.slot] = [...heads.filter((h) => h.startsWith('@')), selector, frame.decls.join('; ')].join(' | ');
    }
  }
  return out.filter((r) => r !== null);
}

describe('container', () => {
  const classes = ['container', 'md:container', 'hover:container', 'before:container'];
  it.each([
    ['the default breakpoints', '', 24],
    [
      'overridden and added breakpoints, in other units',
      '@theme { --breakpoint-md: 70rem; --breakpoint-xs: 500px; --breakpoint-c1: calc(9rem); --breakpoint-c2: calc(8rem); }',
      36,
    ],
  ])("writes Tailwind's rules, a max-width per breakpoint in Tailwind's order: %s", async (_, theme, count) => {
    const ours = flatRules(run(classes, `${IMPORT}\n${theme}`).css, 'bs.utilities');
    const tw = (await twCompile(`@import "tailwindcss";${theme}`, { loadStylesheet, base: twRoot })).build(classes);
    expect(ours).toEqual(flatRules(tw.replaceAll('--tw-', '--bs-'), 'utilities'));
    expect(ours).toHaveLength(count);
  });
});

describe('M3 directives and suggestions', () => {
  it('supports @utility with variants and !important, and rejects invalid names', () => {
    const r = run(
      ['card', 'hover:card', '!card'],
      `${IMPORT}\n@utility card { display: grid; gap: 1rem; }\n@utility 123bad { color: red; }`,
    );
    expect(r.classes).toEqual(['!card', 'card', 'hover:card']);
    expect(r.css).toContain('.card {');
    expect(r.css).toContain('display: grid;');
    expect(r.css).toContain('display: grid !important;');
    expect(r.css).toContain('.hover\\:card:hover');
    expect(r.warnings).toEqual(['Invalid @utility "123bad"']);
  });

  it('supports @custom-variant and @variant, and rejects invalid definitions', () => {
    const r = run(
      ['hocus:flex', 'theme-dark:block'],
      `${IMPORT}\n@custom-variant hocus (&:hover, &:focus);\n@variant theme-dark ([data-theme="dark"] &);\n@custom-variant 123bad (&:hover);`,
    );
    expect(r.classes).toEqual(['hocus:flex', 'theme-dark:block']);
    expect(r.css).toContain('.hocus\\:flex:hover, .hocus\\:flex:focus');
    expect(r.css).toContain('[data-theme="dark"] .theme-dark\\:block');
    expect(r.warnings).toEqual(['Invalid @custom-variant "@custom-variant 123bad (&:hover)"']);
  });

  it('supports @prefix and @import prefix(...), ignoring unprefixed classes', () => {
    const r = run(['bs:flex', 'flex'], `${IMPORT}\n@prefix bs;\n@prefix 123bad;`);
    expect(r.classes).toEqual(['bs:flex']);
    expect(r.css).toContain('.bs\\:flex {');
    expect(r.warnings).toEqual(['Invalid @prefix "123bad"']);
    const r2 = run(['tw:block', 'block'], '@import "@brishstack/css" prefix(tw);');
    expect(r2.classes).toEqual(['tw:block']);
    expect(r2.css).toContain('.tw\\:block {');
  });

  it('accepts a quoted @prefix, as the decisions document writes it', () => {
    for (const line of ['@prefix "bs";', "@prefix 'bs';"]) {
      const r = run(['bs:flex', 'flex'], `${IMPORT}\n${line}`);
      expect(r.classes, line).toEqual(['bs:flex']);
      expect(r.warnings, line).toEqual([]);
    }
    expect(run(['flex'], `${IMPORT}\n@prefix "";`).warnings).toEqual(['Invalid @prefix ""']);
    expect(run(['flex'], `${IMPORT}\n@prefix "1x";`).warnings).toEqual(['Invalid @prefix "1x"']);
  });

  it('suggests close matches for misspelled unknown classes', () => {
    const r = run(['hiden', 'blockk']);
    expect(r.warnings).toEqual([
      'Unknown class "hiden" (did you mean "hidden"?)',
      'Unknown class "blockk" (did you mean "block"?)',
    ]);
  });

  it('supports unified @base, @components (flat for iOS 16.4), @utilities and @variants blocks', () => {
    const css = `
      ${IMPORT}
      @base {
        body { font-family: var(--font-sans); }
      }
      @components {
        .chip-brand {
          padding: 4px 12px;
          &:hover { opacity: 0.9; }
        }
        BadName { color: red; }
      }
      @utilities {
        .content-auto { content-visibility: auto; }
        BadUtil { color: blue; }
      }
      @variants {
        hocus (&:hover, &:focus-visible);
        123bad (&:active);
      }
    `;
    const r = run(['chip-brand', 'content-auto', 'hocus:content-auto', 'content-auto!'], css);
    expect(r.classes).toEqual(['chip-brand', 'content-auto', 'content-auto!', 'hocus:content-auto']);
    expect(r.css).toContain('body {');
    expect(r.css).toContain('.chip-brand {');
    expect(r.css).toContain('.chip-brand:hover {');
    expect(r.css).not.toContain('&:hover');
    expect(r.css).toContain('content-visibility: auto !important;');
    expect(r.css).toContain('.hocus\\:content-auto:hover, .hocus\\:content-auto:focus-visible');
    expect(r.warnings).toEqual([
      'Invalid @components rule "BadName"',
      'Invalid @utilities rule "BadUtil"',
      'Invalid @variants rule "123bad (&:active)"',
    ]);
  });

  it('supports scoped @theme dark and @theme [selector] blocks inside @layer bs.theme', () => {
    const css = `
      ${IMPORT}
      @theme {
        --color-bg: white;
      }
      @theme dark {
        --color-bg: black;
      }
      @theme [data-theme="ocean"] {
        --color-bg: navy;
      }
    `;
    const r = run(['bg-bg'], css);
    expect(r.warnings).toEqual([]);
    const themeStart = r.css.indexOf('@layer bs.theme');
    const utilStart = r.css.indexOf('@layer bs.utilities');
    const themeLayer = r.css.slice(themeStart, utilStart);
    expect(themeLayer).toContain('--color-bg: white;');
    expect(themeLayer).toContain('.dark {');
    expect(themeLayer).toContain('--color-bg: black;');
    expect(themeLayer).toContain('[data-theme="ocean"] {');
    expect(themeLayer).toContain('--color-bg: navy;');
  });
});
