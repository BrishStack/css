import { describe, expect, it } from 'vitest';
import { compareRules, sortKey } from '../src/sort.js';

const key = (raw: string, properties: string[], variants = 0n) => sortKey({ raw, variants, properties });
const order = (...keys: ReturnType<typeof key>[]) => [...keys].sort(compareRules).map((k) => k.raw);

describe('compareRules', () => {
  it('puts the lower variant bitmask first', () => {
    expect(order(key('b', ['display'], 2n), key('a', ['display'], 1n))).toEqual(['a', 'b']);
    expect(order(key('a', ['display'], 1n), key('b', ['display'], 2n))).toEqual(['a', 'b']);
  });

  it('puts shorthands before longhands, and properties missing from the list last', () => {
    expect(order(key('px', ['padding-inline']), key('p', ['padding']))).toEqual(['p', 'px']);
    expect(order(key('x', ['--unlisted']), key('p', ['padding']))).toEqual(['p', 'x']);
    expect(order(key('bg', ['background-color']), key('border-x', ['border-inline-color']))).toEqual([
      'border-x',
      'bg',
    ]);
  });

  it('puts a rule with more properties first when the indexes tie', () => {
    expect(order(key('one', ['padding']), key('two', ['padding', '--unlisted']))).toEqual(['two', 'one']);
    expect(order(key('two', ['padding', '--unlisted']), key('one', ['padding']))).toEqual(['two', 'one']);
  });

  it('falls through to the class name when everything else ties', () => {
    expect(order(key('b', ['--x']), key('a', ['--y']))).toEqual(['a', 'b']);
  });

  it('compares digit runs as numbers, then by text when the numbers are equal', () => {
    const p = ['padding'];
    expect(order(key('p-10', p), key('p-9', p), key('p-2', p))).toEqual(['p-2', 'p-9', 'p-10']);
    expect(order(key('p-01', p), key('p-1', p))).toEqual(['p-01', 'p-1']);
    expect(order(key('p-1x', p), key('p-1', p))).toEqual(['p-1', 'p-1x']);
    expect(order(key('p-1', p), key('p-a', p))).toEqual(['p-1', 'p-a']);
  });
});
