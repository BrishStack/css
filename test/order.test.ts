import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { compile as twCompile } from 'tailwindcss';
import { expect, it } from 'vitest';
import { compile, escapeClass } from '../src/index.js';
import { base as classes } from './parity/corpus.js';

const twRoot = resolve('node_modules/tailwindcss');
const loadStylesheet = async (id: string, base: string) => {
  const path = id === 'tailwindcss' ? join(twRoot, 'index.css') : resolve(base, id);
  return { path, base: dirname(path), content: readFileSync(path, 'utf8') };
};

const VARIANTS = ['', 'hover:', 'md:', 'dark:', 'md:hover:', 'sm:', 'max-md:', 'first:', 'focus:', 'before:'];

it('orders the whole corpus as Tailwind 4.3.5 does', async () => {
  const all = VARIANTS.flatMap((v) => classes.map((c) => v + c));
  const ours = compile('@import "@brishstack/css"; @import "@brishstack/css/presets/tailwind-colors.css";', {
    candidates: all,
  }).classes;
  const tw = (await twCompile('@import "tailwindcss";', { loadStylesheet, base: twRoot })).build(all);
  // Tailwind's order: each class at its first selector in the utilities layer.
  const bySelector = new Map(all.map((c) => [`.${escapeClass(c)}`, c]));
  const twOrder = new Set<string>();
  for (const m of (tw.split('@layer utilities {')[1] as string).matchAll(/\.(?:\\[\da-f]{1,6} ?|\\.|[\w-])+/g)) {
    const c = bySelector.get(m[0]);
    if (c) twOrder.add(c);
  }
  const at = new Map(ours.map((c, i) => [c, i]));
  const shared = [...twOrder].filter((c) => at.has(c));
  expect(shared.length).toBeGreaterThan(all.length * 0.9);
  const inversions = shared.slice(1).flatMap((c, i) => {
    const prev = shared[i] as string;
    return (at.get(prev) as number) > (at.get(c) as number) ? [`${prev} before ${c}`] : [];
  });
  expect(inversions).toEqual([]);
  // the corpus times ten variants: over 5 s under coverage
}, 60_000);
