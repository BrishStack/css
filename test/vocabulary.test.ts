import { expect, it } from 'vitest';
import { compile } from '../src/index.js';
import { createRegistry } from '../src/utilities/index.js';
import { ENABLED, familyOf } from './parity/families.js';
import { uncompiled } from './parity/known.js';
import { tailwindClasses } from './parity/tailwind-list.js';

const all = tailwindClasses().filter((c) => ENABLED.includes(familyOf(c)));
const ours = new Set(
  compile('@import "@brishstack/css"; @import "@brishstack/css/presets/tailwind-colors.css";', { candidates: all })
    .classes,
);
const skipped = (c: string) => uncompiled.some(([re]) => re.test(c));

it('compiles every Tailwind class of each enabled family', () => {
  const missing: Record<string, string[]> = {};
  for (const c of all) if (!ours.has(c) && !skipped(c)) (missing[familyOf(c)] ??= []).push(c);
  expect(missing).toEqual({});
});

it('lists no class in `uncompiled` that we compile', () => {
  expect(all.filter((c) => ours.has(c) && skipped(c))).toEqual([]);
});

it('enables the family of every class the registry lists', () => {
  expect([...new Set(createRegistry().list().map(familyOf))].filter((f) => !ENABLED.includes(f))).toEqual([]);
});

it('enables only families with at least one Tailwind class', () => {
  const named = new Set(tailwindClasses().map(familyOf));
  expect(ENABLED.filter((f) => !named.has(f))).toEqual([]);
});

it('puts the numeric font-variant classes in one family', () => {
  const classes = 'normal-nums ordinal slashed-zero lining-nums oldstyle-nums proportional-nums tabular-nums';
  expect(`${classes} diagonal-fractions stacked-fractions`.split(' ').map(familyOf)).toEqual(
    Array(9).fill('font-variant'),
  );
  expect(['normal-case', 'ordinal-x', 'font-sans'].map(familyOf)).toEqual(['normal', 'ordinal', 'font']);
});

// The familyOf names of the families the later tasks list, as ENABLED must spell them.
it('names the families of the later tasks', () => {
  const names = `sr-only not-sr-only isolate isolation object aspect container mbs mbe pbs pbe order scroll-m scroll-p
    snap overscroll columns break box-decoration float clear table grid-cols grid-rows col row grid-flow auto-cols
    auto-rows place-content place-items place-self justify-items justify-self indent line-clamp list underline-offset
    decoration antialiased subpixel-antialiased hyphens tab align whitespace content wrap text-shadow translate rotate
    scale skew transform origin perspective perspective-origin backface transform-style transition duration delay ease
    animate will-change blur brightness contrast drop-shadow grayscale hue-rotate invert saturate sepia filter backdrop
    mix-blend bg-blend tabular-nums`.split(/\s+/);
  const counts = new Map<string, number>();
  for (const c of tailwindClasses()) counts.set(familyOf(c), (counts.get(familyOf(c)) ?? 0) + 1);
  const dead = names.map(familyOf).filter((f) => !counts.has(f));
  expect(Object.fromEntries(names.map((n) => [n, familyOf(n)]))).toMatchObject({
    'sr-only': 'sr',
    'not-sr-only': 'not',
    'box-decoration': 'box',
    'grid-cols': 'grid',
    'auto-cols': 'auto',
    'place-content': 'place',
    'justify-items': 'justify',
    'underline-offset': 'underline',
    'subpixel-antialiased': 'subpixel',
    'perspective-origin': 'perspective',
    'transform-style': 'transform',
    'will-change': 'will',
    'hue-rotate': 'hue',
    'mix-blend': 'mix',
    'bg-blend': 'bg',
    'tabular-nums': 'font-variant',
  });
  // Tailwind's list has no filter or filter-none: Task 8's `filter` names no family.
  expect(dead).toEqual(['filter']);
});

it('names families by their first word, or by a two-word family', () => {
  expect(
    ['hover:-inset-s-1', 'mask-r-from-0', 'scroll-mx-2', 'md:inset-shadow-sm', 'bg-red-500'].map(familyOf),
  ).toEqual(['inset', 'mask', 'scroll-m', 'inset-shadow', 'bg']);
});
