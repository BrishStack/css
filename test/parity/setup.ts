import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { compile as twCompile } from 'tailwindcss';
import type { TestProject } from 'vitest/node';
import { compile } from '../../src/index.js';
import { corpus } from './corpus.js';

declare module 'vitest' {
  interface ProvidedContext {
    parity: { ours: string; tailwind: string; classes: string[] };
  }
}

const twRoot = resolve('node_modules/tailwindcss');
const loadStylesheet = async (id: string, base: string) => {
  const path = id === 'tailwindcss' ? join(twRoot, 'index.css') : resolve(base, id);
  return { path, base: dirname(path), content: readFileSync(path, 'utf8') };
};

/** Builds both stylesheets for the corpus in Node, for the browser parity test to inject. */
export default async function setup(project: TestProject) {
  const { css: ours, warnings } = compile(
    '@import "@brishstack/css"; @import "@brishstack/css/presets/tailwind-colors.css";',
    { candidates: corpus },
  );
  if (warnings.length) throw new Error(`the corpus compiles with warnings: ${warnings.join('; ')}`);
  const tailwind = (await twCompile('@import "tailwindcss";', { loadStylesheet, base: twRoot })).build(corpus);
  project.provide('parity', { ours, tailwind, classes: corpus });
}
