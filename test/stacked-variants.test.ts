import { compile as tailwind } from 'tailwindcss';
import { beforeAll, describe, expect, it } from 'vitest';
import { compile } from '../src/index.js';

/** Selectors and at-rules around the one declaration, in the same spelling for both. */
const shape = (css: string) => {
  const lines = css.replace(/\/\*[\s\S]*?\*\//g, '').split('\n');
  const heads: string[] = [];
  for (const line of lines.map((l) => l.trim())) {
    if (line.startsWith('padding:') || line.startsWith('margin-inline'))
      return heads.join(' ').replace(/\s*>\s*/g, '>');
    if (line.endsWith('{')) heads.push(line.slice(0, -1).trim());
    else if (line === '}') heads.pop();
  }
  return '';
};

// Two and three variants in a row, in both orders where both mean something.
const STACKS =
  '*:first *:last *:not-first *:hover *:data-[x] *:[&.a] *:sm:first first:* hover:* has-checked:* dark:*:first **:hover **:data-[x]:first ' +
  'group-hover:first first:group-hover group-data-[x]:hover peer-checked:first *:group-hover group-hover:* in-focus:first *:in-focus ' +
  '[&_svg]:first first:[&_svg] [&_svg]:hover hover:[&_svg] [&>p]:* md:hover hover:md md:first:hover first:before hover:file file:hover ' +
  'in-data-[x] in-data-[x=y]:hover in-aria-checked has-data-[x] has-aria-checked:first *:has-data-[x]';

describe('stacked variants select what they select in Tailwind 4', () => {
  let build: (candidates: string[]) => string;
  beforeAll(async () => {
    // A fresh compiler for each class: `build` adds to what it built before.
    const theme = '@theme { --spacing: 1px; --breakpoint-sm: 40rem; --breakpoint-md: 48rem; } @tailwind utilities;';
    const compilers = new Map(
      await Promise.all(
        STACKS.split(' ')
          .flatMap((s) => [`${s}:p-1`, `${s}:space-x-1`])
          .map(async (c) => [c, await tailwind(theme)] as const),
      ),
    );
    build = ([c]) => (compilers.get(c as string) as { build(c: string[]): string }).build([c as string]);
  });
  const ours = (c: string) => {
    const { css } = compile('@import "@brishstack/css";', { candidates: [c] });
    return shape(css.slice(css.indexOf('@layer bs.utilities {') + '@layer bs.utilities {'.length));
  };
  it.each(STACKS.split(' '))('%s', (stack) => {
    expect(ours(`${stack}:p-1`)).toBe(shape(build([`${stack}:p-1`])));
    // Its rule is for the children, and stays innermost. A pseudo-element has none.
    if (!/before|file/.test(stack)) expect(ours(`${stack}:space-x-1`)).toBe(shape(build([`${stack}:space-x-1`])));
  });
});
