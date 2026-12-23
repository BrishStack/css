import { expect, it } from 'vitest';
import { compile } from '../src/index.js';
import { corpus } from './parity/corpus.js';

// The browser reads a rule back with duplicates collapsed, so a property written twice (a wrong first value
// hidden by a right one) is caught here, from the text we emit.
it('declares no property twice in any rule of the parity corpus', () => {
  const { css } = compile('@import "@brishstack/css"; @import "@brishstack/css/presets/tailwind-colors.css";', {
    candidates: corpus,
  });
  const utilities = css.slice(css.indexOf('@layer bs.utilities'));
  const twice: string[] = [];
  let rules = 0;
  for (const [, head, body] of utilities.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    const props = (body as string)
      .split(';')
      .map((d) => d.slice(0, d.indexOf(':')).trim())
      .filter(Boolean);
    rules++;
    if (new Set(props).size !== props.length) twice.push(`${(head as string).trim()}: ${props.join(' ')}`);
  }
  expect(rules).toBeGreaterThan(corpus.length * 0.9);
  expect(twice).toEqual([]);
}, 30_000);
