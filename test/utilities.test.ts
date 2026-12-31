import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { compile as twCompile } from 'tailwindcss';
import { beforeAll, describe, expect, it } from 'vitest';
import { compile } from '../src/compile.js';
import { parseClass } from '../src/parse.js';
import { type Declaration, isAtRule, SORT } from '../src/registry.js';
import { defaultTheme } from '../src/theme/defaults.js';
import { tailwindColors } from '../src/theme/tailwind-colors.js';
import { Theme } from '../src/theme/theme.js';
import { createRegistry } from '../src/utilities/index.js';

const registry = createRegistry();
const parse = (cls: string) => parseClass(cls, (r) => registry.isRoot(r));
// Both palettes on both sides, so every listed class and every edge class has its colour in each engine.
const bothPalettes = new Theme(defaultTheme).extend(tailwindColors);
const palette = [...defaultTheme]
  .filter(([k]) => /^--(?:color-|radius-(?:control|corner|panel)$)/.test(k))
  .map(([k, v]) => `${k}: ${v};`);
const ours = (cls: string, theme = bothPalettes) => {
  const c = parse(cls);
  // the sort marker is never written, as Tailwind's --tw-sort; a nested at-rule's declarations follow it, as here
  return (c && registry.compile(c, theme)?.filter(([p]) => p !== SORT && !isAtRule(p))) ?? null;
};

// Tailwind's names, renamed to ours. Bootstrap 5 defines --bs-border-style and --bs-backdrop-opacity, so ours differ.
const rename = (s: string) =>
  s
    .replaceAll('--tw-border-style', '--bs-border-line-style')
    .replaceAll('--tw-backdrop-opacity', '--bs-backdrop-alpha')
    .replaceAll('--tw-', '--bs-');

const TAILWIND = `@import "tailwindcss"; @theme { ${palette.join(' ')} }`;
const twRoot = resolve('node_modules/tailwindcss');
const loadStylesheet = async (id: string, base: string) => {
  const path = id === 'tailwindcss' ? join(twRoot, 'index.css') : resolve(base, id);
  return { path, base: dirname(path), content: readFileSync(path, 'utf8') };
};

/** Tailwind's declarations for one class (the last value per property: the modern branch), and its @property blocks. */
async function tailwind(cls: string): Promise<{ decls: Declaration[] | null; atProperties: string[] }> {
  const css = rename((await twCompile(TAILWIND, { loadStylesheet, base: twRoot })).build([cls]));
  const at = css.indexOf('@layer utilities {');
  const atProperties = [...css.matchAll(/@property [^{]+\{[^}]*\}/g)].map((m) => m[0].replace(/\s+/g, ' '));
  if (at < 0) return { decls: null, atProperties };
  const body = css.slice(at).split(/\n}\n/)[0] as string;
  const map = new Map<string, string>();
  for (const m of body.matchAll(/^\s+([-\w]+): (.*);$/gm)) map.set(m[1] as string, m[2] as string);
  return { decls: map.size ? [...map] : null, atProperties };
}

describe('the brief table, as Tailwind writes it', () => {
  const table: [string, Declaration[] | null][] = [
    ['p-4', [['padding', 'calc(var(--spacing) * 4)']]],
    ['-mt-2', [['margin-top', 'calc(var(--spacing) * -2)']]],
    ['px-2.5', [['padding-inline', 'calc(var(--spacing) * 2.5)']]],
    ['p-px', [['padding', '1px']]],
    ['w-1/2', [['width', 'calc(1 / 2 * 100%)']]],
    ['w-full', [['width', '100%']]],
    ['max-w-lg', [['max-width', 'var(--container-lg)']]],
    [
      'text-sm',
      [
        ['font-size', 'var(--text-sm)'],
        ['line-height', 'var(--bs-leading, var(--text-sm--line-height))'],
      ],
    ],
    [
      'font-bold',
      [
        ['--bs-font-weight', 'var(--font-weight-bold)'],
        ['font-weight', 'var(--font-weight-bold)'],
      ],
    ],
    ['bg-red-500', [['background-color', 'var(--color-red-500)']]],
    ['bg-red-500/50', [['background-color', 'color-mix(in oklab, var(--color-red-500) 50%, transparent)']]],
    ['rounded-lg', [['border-radius', 'var(--radius-lg)']]],
    [
      'border-2',
      [
        ['border-style', 'var(--bs-border-line-style)'],
        ['border-width', '2px'],
      ],
    ],
    ['opacity-50', [['opacity', '50%']]],
    ['flex', [['display', 'flex']]],
    ['hidden', [['display', 'none']]],
    ['p-foo', null],
    ['w-[37px]', [['width', '37px']]],
    ['[mask-type:luminance]', [['mask-type', 'luminance']]],
  ];
  it.each(table)('%s', (cls, expected) => {
    expect(ours(cls)).toEqual(expected);
  });
});

// Classes beyond list(): edges, keywords, negatives, arbitrary values, and classes Tailwind rejects.
const edges =
  `inset-auto inset-px -inset-px -inset-full -inset-x-2 -top-1/2 end-auto -start-px -m-px -m-0 m-auto mx-auto
  -mt-[3px] p-[3px] p-1.3 p-1.25 p-01 p-auto -p-4 -w-4 -m-auto -z-auto -top-auto -basis-4 p-1/2 gap-1/2 -gap-2 gap-full
  w-5/0 h-xs h-lh size-screen size-xs max-w-auto min-h-xs w-dvh h-dvw w-[calc(100%-1rem)] size-[3px] max-w-[10ch]
  -z-10 z-[5] z-1.5 z-(--z) flex-2 flex-1/2 -flex-1 flex-[2_2_0%] grow-2 grow-[2] shrink-2 basis-[30%] basis-(--b)
  text-sm/6 text-sm/tight text-sm/[20px] text-sm/foo text-sm/(--x) text-xs/none text-xs/0 text-[14px] text-[14px]/6
  text-[1.5rem]/[2] text-[#fff] text-[larger] text-[var(--x)] text-[length:var(--x)] text-[color:var(--x)] text-(--t)
  font-900 font-[500] font-[Inter] font-[family-name:Inter] font-(--f) font-weight-bold leading-none leading-0 leading-px
  leading-[1.3] leading-(--l) -tracking-wide -tracking-[1px] tracking-[0.1em] tracking-4 opacity-7 opacity-2.5
  opacity-101 opacity-[.5] opacity-[50%] opacity-(--o) -opacity-5 bg-current/50 bg-transparent/50 bg-red-500/[33%]
  bg-red-500/[0.5] bg-red-500/2.5 bg-red-500/foo bg-red-500/101 bg-red-500/(--o) bg-white/10 bg-[#123456]
  bg-[#123456]/50 bg-[url(/a.png)] bg-[linear-gradient(red,blue)] bg-[color:var(--x)] bg-(--x) text-red-500/50
  border-red-500/25 border-[3px] border-[thin] border-[#f00] border-[length:var(--x)] border-[var(--x)] border-x-[3px]
  border-x-red-500 border-3 border-(--b) shadow-[0_0_2px] shadow-[inset_0_1px_red] shadow-[var(--x)] shadow-[none]
  shadow-[0_1px_rgb(0_0_0/0.5),0_2px_#000] rounded-[3px] rounded-5xl -rounded-lg rounded-t-[4px]
  rounded-(--r) rounded-ss-[4px] font-stretch-51% font-stretch-50.5% font-stretch-49% font-stretch-201% font-stretch-[66%]
  font-stretch-(--x) border-spacing-[3px] border-spacing-1/2 -border-spacing-1 border-spacing-x-[2px] border-spacing-(--x)
  border-spacing-0.5 font-sans/50 -start-1/2 -start-0 start-0.5 -m-1 leading-1 text-sm/1 -z-0 -start-[3px] -z-[2]
  bg-[10px] bg-[auto_100px] bg-[center_top_1rem] bg-[50%] bg-[cover] bg-[length:10px] bg-[position:10px]
  bg-[image:var(--x)] bg-[url(/a.png),linear-gradient(red,blue)] bg-[10px]/50 bg-[calc(10px+1rem)] bg-[1px_2px_3px]
  bg-linear-to-r/oklch bg-linear-45/longer bg-linear-45/[in_hsl] bg-linear-[25deg,red,blue] -bg-linear-[25deg]
  -bg-linear-[to_right] bg-linear-[to_right] bg-linear-[25deg]/oklch -bg-linear-to-r bg-linear-1.5 bg-linear
  bg-radial-[at_25%_25%] bg-radial/srgb bg-radial-foo -bg-radial bg-conic/[in_hsl] -bg-conic-90 bg-conic-[from_0deg]
  bg-conic-foo from-[10px] from-[red] to-[var(--x)] via-[length:var(--x)] via-12.5% from-12.5% from-5%/50 to-red-500/50
  via-none/50 shadow-md/50 shadow-red-500/50 shadow-[0_0_2px]/50 shadow-[red] shadow-xl/[0.2] shadow-inner/50
  shadow-md/foo shadow-inherit/50 shadow-[0_1px_rgb(0_0_0/0.5),0_2px_currentcolor]/25 stroke-[2] stroke-[red] stroke-1.5
  stroke-2/50 accent-[red] placeholder-red-500/50 ring-red-500/50 ring-offset-[red] outline-[red] decoration-[red]
  decoration-red-500/[0.5] fill-[red]/50 caret-current/50 shadow/50 shadow/foo border/50 text/50 -shadow/50 rounded/50
  space-x-0 -space-x-0 space-y-[0px] space-x-[0] space-x-[0rem] space-x-[0%] -space-x-px -space-x-[3px] space-x-1/2
  -space-x-reverse space-x-reverse/50 space-x-[calc(1px+2px)] space-x-[color:red] divide-x-[3px]/50 divide-x-[color:red]
  divide-x-[thin] divide-y-[length:var(--x)] divide-[3px] divide-[red] divide-red-500/50 divide-current -divide-x
  divide-x-px divide-x-reverse/50 divide-dashed/50 divide-hidden ring-[3px] ring-[thin] ring-[length:var(--x)]
  ring-[number:3] ring-2/50 ring-inset/50 -ring-2 ring-1.5 inset-ring-[3px] inset-ring-red-500/50 inset-ring/50
  ring-offset-[3px] ring-offset-[3px]/50 ring-offset-2/50 ring-offset ring-offset-[color:var(--x)] outline-[3px]
  outline-[thin] outline-[length:var(--x)] outline-[50%] outline-[number:2] outline-2/50 outline/50 outline-1.5
  outline-offset-[3px] -outline-offset-[3px] -outline-offset-0 outline-offset-px outline-offset-[color:red]
  -outline-hidden outline-hidden! space-x-4! border-bs-[thin] border-be-[3px] border-s-red-500/50 border-be-[red]
  -border-bs-2 border-bs-2/50 order-[3] -order-[3] order-(--x) order-13 -order-first order-0 order-1.5 columns-[3]
  columns-13 columns-(--x) columns-0 -columns-2 aspect-[4/3] aspect-4/3 aspect-(--x) aspect-0/1 aspect-1.5/2 aspect-3 aspect-01/2 aspect-1/2.5 aspect-video/2 aspect-[4/3]/2 aspect-16/9/2
  aspect-video/50 object-[3px_4px] object-(--x) object-foo scroll-m-[3px] -scroll-m-[3px] scroll-mx-(--x) scroll-m-1/2
  scroll-m-auto scroll-p-[3px] -scroll-p-1 scroll-pbs-1/2 -scroll-mbe-px inline-[3px] max-inline-[3px] block-1/2
  block-prose inline-prose inline-lh block-dvw max-inline-auto max-block-auto min-inline-none inset-s-[3px]
  -inset-s-[3px] -inset-bs-1/2 inset-be-auto -inset-e-auto mbs-[3px] -mbs-[3px] -mbe-auto pbs-[3px] -pbs-1 snap-foo
  -snap-x snap-x/50 snap-constructor break-words box-decoration-[x] float-[left] container/50 container-foo
  grid-cols-0 grid-cols-01 grid-cols-13 grid-cols-1.5 -grid-cols-2 grid-cols-[1fr_2fr] grid-cols-[repeat(2,1fr)]
  grid-cols-(--x) grid-rows-[length:10px] grid-cols-constructor col-0 -col-0 -col-3 -col-auto col-[2] -col-[2]
  -col-(--x) col-1.5 col-span-0 col-span-13 -col-span-2 col-span-[2] col-span-(--x) -col-span-full col-start-0
  col-start-14 -col-end-13 -col-start-auto col-start-[3] row-[1/3] row-1/3 -row-4 row-span-[2] row-end-toString
  auto-cols-0 auto-cols-1 auto-cols-1.5 auto-cols-0.3 auto-rows-px -auto-cols-2 auto-cols-[10px] auto-cols-(--y)
  auto-rows-constructor grid-flow-foo place-self-foo justify-items-baseline
  indent-[3px] -indent-[3px] -indent-0 -indent-px indent-1.3 indent-(--x) indent-1/2 line-clamp-0 line-clamp-[7]
  line-clamp-(--x) line-clamp-1.5 -line-clamp-2 list-[upper-roman] list-(--x) list-image-[url(x.png)] list-image-(--x)
  list-image-foo list-foo align-[4px] align-(--x) align-foo tab-3 tab-0 tab-[13] tab-(--x) tab-1.5 -tab-2
  underline-offset-3 -underline-offset-0 -underline-offset-auto underline-offset-[3px] -underline-offset-[3px]
  underline-offset-1.5 underline-offset-(--x) decoration-3 decoration-1.5 decoration-[3px]
  decoration-[length:var(--x)] decoration-(--x) decoration-[wavy] decoration-2/50 -decoration-2 content-[x]
  content-["a;b}"] content-['x'] content-(--x) content-[attr(x)] content-foo content-none/50 text-shadow
  text-shadow-[0_0_2px_red] text-shadow-[0_0_2px_red,0_1px_red] text-shadow-[2px_2px] text-shadow-[inherit]
  text-shadow-[none] text-shadow-[var(--x)] text-shadow-(--x)
  text-shadow-[red] text-shadow-sm/50 text-shadow-sm/[0.3] text-shadow-2xs/7.5 text-shadow-[0_0_2px_red]/50
  text-shadow-[0_0_2px_currentcolor]/50 text-shadow-red-500/50 text-shadow-black/50 text-shadow-none/50
  text-shadow-inherit/50 text-shadow-sm/foo -text-shadow-sm tabular-nums/50 -ordinal ordinal-x shadow-[inherit]
  shadow-[2px_2px] shadow-[var(--a)_var(--b)_red] shadow-[inset_var(--x)_red] shadow-[var(--a)_var(--b)_#000]
  shadow-[1px_var(--x)] shadow-[0_0_var(--a)_var(--b)] shadow-[var(--x),inherit] shadow-[var(--x)]
  text-shadow-[var(--a)_var(--b)_red] text-shadow-[inset_var(--x)_red] text-shadow-[var(--a)_var(--b)_#000]
  text-shadow-[1px_var(--x)] text-shadow-[0_0_var(--a)_var(--b)] text-shadow-[var(--x),inherit] text-shadow-[var(--x)]
  text-shadow-[inherit] translate-[10px] -translate-[10px] translate-x-[10px] translate-z-[10px] rotate-[30deg]
  -rotate-[30deg] rotate-x-[30deg] -rotate-x-[30deg] scale-[1.5] -scale-[1.5] scale-x-[1.5] skew-[10deg]
  -skew-[10deg] skew-x-[10deg] transform transform-[scale(1.5)] origin-[50%_50%] perspective-[500px]
  perspective-origin-[50%_50%] transition transition-[width,height] duration-[250ms] delay-[250ms]
  ease-[cubic-bezier(0.1,0.7,1.0,0.1)] animate-[wiggle_1s_ease-in-out_infinite] will-change-[top,left]
  translate-3d-4 scale-3d-4 rotate-foo rotate-x-foo scale-foo scale-x-foo skew-foo transform-foo origin-foo
  perspective-foo duration-foo duration-initial-4 delay-foo ease-foo ease-initial-4 ease-linear-4 animate-foo
  will-change-foo transition-foo blur-[2px] blur-foo brightness-[1.2] brightness-foo grayscale-[0.5]
  grayscale-foo hue-rotate-[45deg] -hue-rotate-[45deg] hue-rotate-foo backdrop-blur-[2px] backdrop-opacity-[0.5]
  drop-shadow-[0_1px_1px_red] drop-shadow-[0_1px_1px_red]/50 drop-shadow-red-500/50 drop-shadow-inherit/50
  drop-shadow-sm/foo drop-shadow-foo filter filter-none filter-[blur(2px)] filter-foo backdrop-filter
  backdrop-filter-none backdrop-filter-[blur(2px)] backdrop-filter-foo backdrop-opacity-foo contrast-[1.2]
  contrast-foo saturate-foo invert-foo sepia-foo backdrop-blur-foo drop-shadow-none/50 drop-shadow-sm/25
  drop-shadow-[var(--x)] blur hue-rotate drop-shadow drop-shadow-(--x) drop-shadow-red-500/foo
  drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)] drop-shadow-[0_1px_1px_rgb(255,0,0)]
  drop-shadow-[0_1px_1px_rgba(0,0,0,0.5),0_2px_2px_rgb(1,2,3)] cursor-[pointer] cursor-foo zoom-[1.5] zoom-foo
  scrollbar-thumb-foo scrollbar-track-[red] touch-pan-x-4 touch-pan-y-4 touch-pinch-zoom-4 contain-size-4
  contain-layout-4 contain-paint-4 contain-style-4 inset-shadow inset-shadow-[inset_0_1px_1px_red]
  inset-shadow-[inset_0_1px_1px_red]/50 inset-shadow-red-500/50 inset-shadow-sm/25 inset-shadow-none/50
  inset-shadow-foo mask-t-from-4 mask-t-from-red-500 mask-t-from-[10px] mask-t-from-[red] -mask-t-from-50%
  mask-t-from-foo mask-linear-45 -mask-linear-45 mask-linear-[45deg] mask-linear-foo mask-linear-from-red-500
  mask-linear-from-foo mask-radial-[circle] mask-radial-foo mask-radial-from-red-500 mask-radial-from-foo
  mask-conic-45 -mask-conic-45 mask-conic-[45deg] mask-conic-foo mask-conic-from-red-500 mask-conic-from-foo
  bg-mauve-500 text-mist-500 border-olive-500 fill-taupe-500 accent-nope`.split(/\s+/);

describe('parity with Tailwind 4.3.5', () => {
  const classes = [...new Set([...registry.list(), ...edges])];
  const expected = new Map<string, Awaited<ReturnType<typeof tailwind>>>();
  beforeAll(async () => {
    for (const cls of classes) expected.set(cls, await tailwind(cls));
  }, 180_000);

  it('gives the same declarations as Tailwind for every listed and edge class', () => {
    // container writes a max-width per breakpoint, which this flat reading collapses: its own test checks it
    const diffs = classes
      .filter((cls) => cls !== 'container')
      .map((cls) => ({ cls, ours: ours(cls), tailwind: expected.get(cls)?.decls }))
      .filter((d) => JSON.stringify(d.ours) !== JSON.stringify(d.tailwind));
    expect(diffs).toEqual([]);
  });

  it('reports the @property registrations Tailwind emits', () => {
    const diffs = classes
      .map((cls) => {
        const c = parse(cls);
        return {
          cls,
          ours: c ? registry.atProperties(c, bothPalettes) : [],
          tailwind: expected.get(cls)?.atProperties,
        };
      })
      .filter((d) => JSON.stringify(d.ours) !== JSON.stringify(d.tailwind));
    expect(diffs).toEqual([]);
  });
});

describe('Registry', () => {
  it('lists at least 300 classes, each compiling', () => {
    const list = registry.list();
    expect(list.length).toBeGreaterThanOrEqual(300);
    expect(list.filter((cls) => !ours(cls))).toEqual([]);
    expect(list).toContain('bg-lotus-950');
  });

  it('appends !important to every value', () => {
    expect(ours('font-bold!')).toEqual([
      ['--bs-font-weight', 'var(--font-weight-bold) !important'],
      ['font-weight', 'var(--font-weight-bold) !important'],
    ]);
  });

  it('rejects a negative or a modifier the utility does not take', () => {
    expect(ours('-p-4')).toBeNull();
    expect(ours('-opacity-50')).toBeNull();
    expect(ours('p-4/50')).toBeNull();
  });

  it('reports the properties a class sets', () => {
    const c = parse('size-4');
    expect(c && registry.properties(c)).toEqual(['width', 'height']);
    const placeholder = parse('placeholder-chili-500');
    expect(placeholder && registry.properties(placeholder)).toEqual(['color']);
  });

  it('follows theme overrides', () => {
    const theme = new Theme(defaultTheme).extend([['--color-brand', '#f00']]);
    expect(ours('bg-brand', theme)).toEqual([['background-color', 'var(--color-brand)']]);
    expect(ours('bg-brand')).toBeNull();
  });

  it('emits @keyframes once per used animation at the top level after layers', () => {
    const spin = compile('@import "@brishstack/css";', { candidates: ['animate-spin', 'hover:animate-spin'] }).css;
    expect(spin.match(/@keyframes spin/g)).toHaveLength(1);
    expect(spin.indexOf('@keyframes spin')).toBeGreaterThan(spin.indexOf('@layer bs.utilities'));
    expect(spin).not.toContain('@keyframes bounce');
    expect(compile('@import "@brishstack/css";', { candidates: ['animate-none'] }).css).not.toContain('@keyframes');
    expect(
      compile('@import "@brishstack/css";', { candidates: ['content-["spin"]', 'content-["bounce"]'] }).css,
    ).not.toContain('@keyframes');
    expect(compile('@import "@brishstack/css";', { candidates: ['animate-[spin_2s_linear_infinite]'] }).css).toContain(
      '@keyframes spin',
    );
  });
});
