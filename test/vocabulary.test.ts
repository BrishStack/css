import { expect, it } from 'vitest';
import { compile } from '../src/index.js';
import { createRegistry } from '../src/utilities/index.js';
import { ENABLED, familyOf } from './parity/families.js';
import { uncompiled } from './parity/known.js';
import { tailwindClasses } from './parity/tailwind-list.js';

const all = tailwindClasses().filter((c) => ENABLED.includes(familyOf(c)));
const ours = new Set(compile('@import "@brishstack/css";', { candidates: all }).classes);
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

it('names families by their first word, or by a two-word family', () => {
  expect(
    ['hover:-inset-s-1', 'mask-r-from-0', 'scroll-mx-2', 'md:inset-shadow-sm', 'bg-red-500'].map(familyOf),
  ).toEqual(['inset', 'mask', 'scroll-m', 'inset-shadow', 'bg']);
});
