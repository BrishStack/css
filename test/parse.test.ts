import { describe, expect, it } from 'vitest';
import { parseClass, validArbitrary } from '../src/parse.js';

const roots = new Set('p px bg w text translate-x top flex rounded mt inset-x grid-cols content'.split(' '));
const isRoot = (r: string) => roots.has(r);
const parse = (c: string) => parseClass(c, isRoot);
const named = (value: string, fraction: string | null = null) => ({ kind: 'named', value, fraction });
const arb = (value: string, dataType: string | null = null) => ({ kind: 'arbitrary', value, dataType });

describe('parseClass', () => {
  it('parses a plain utility', () => {
    expect(parse('p-4')).toEqual({
      raw: 'p-4',
      variants: [],
      important: false,
      negative: false,
      root: 'p',
      value: named('4'),
      modifier: null,
      property: null,
    });
  });

  it('parses variants, negative, fraction and important', () => {
    expect(parse('md:hover:-translate-x-1/2!')).toMatchObject({
      variants: ['md', 'hover'],
      negative: true,
      important: true,
      root: 'translate-x',
      value: named('1/2', '1/2'),
      modifier: null,
    });
  });

  it('accepts the v3 leading important', () => {
    expect(parse('!p-4')).toMatchObject({ important: true, root: 'p' });
  });

  it('parses modifiers', () => {
    expect(parse('bg-red-500/50')).toMatchObject({ root: 'bg', value: named('red-500'), modifier: named('50') });
    expect(parse('bg-red-500/[0.5]')).toMatchObject({ modifier: arb('0.5') });
    expect(parse('bg-red-500/(--o)')).toMatchObject({ modifier: arb('var(--o)') });
  });

  it('parses arbitrary values', () => {
    expect(parse('w-[37px]')?.value).toEqual(arb('37px'));
    expect(parse('bg-(--brand)')?.value).toEqual(arb('var(--brand)'));
    expect(parse('grid-cols-[1fr_2fr]')?.value).toEqual(arb('1fr 2fr'));
    expect(parse('content-[a\\_b]')?.value).toEqual(arb('a_b'));
    expect(parse('bg-[url(a_b.png)]')?.value).toEqual(arb('url(a_b.png)'));
    expect(parse('top-[calc(100%-1rem)]')?.value).toEqual(arb('calc(100% - 1rem)'));
    expect(parse('top-[calc(var(--a-b)+1px)]')?.value).toEqual(arb('calc(var(--a-b) + 1px)'));
    expect(parse("content-['a;b']")?.value).toEqual(arb("'a;b'"));
  });

  it('spaces a minus before a function, a name or a signed number', () => {
    expect(parse('w-[calc(100dvh-var(--x))]')?.value).toEqual(arb('calc(100dvh - var(--x))'));
    expect(parse('w-[calc(var(--x)-var(--y))]')?.value).toEqual(arb('calc(var(--x) - var(--y))'));
    expect(parse('w-[calc(100%-env(safe-area-inset-top))]')?.value).toEqual(
      arb('calc(100% - env(safe-area-inset-top))'),
    );
    expect(parse('w-[calc(100%-min(1px,2px))]')?.value).toEqual(arb('calc(100% - min(1px, 2px))'));
    expect(parse('w-[calc(1rem+-2px)]')?.value).toEqual(arb('calc(1rem + -2px)'));
    expect(parse('w-[calc(100%--1px)]')?.value).toEqual(arb('calc(100% - -1px)'));
  });

  it('spaces maths in min, max, clamp and nesting', () => {
    expect(parse('w-[min(100%-2rem,40rem)]')?.value).toEqual(arb('min(100% - 2rem, 40rem)'));
    expect(parse('w-[max(1px*2,calc(1px+2px))]')?.value).toEqual(arb('max(1px * 2, calc(1px + 2px))'));
    expect(parse('w-[clamp(1rem,2vw+1rem,3rem)]')?.value).toEqual(arb('clamp(1rem, 2vw + 1rem, 3rem)'));
    expect(parse('w-[min(var(--a-b)-1px,ease-in-out)]')?.value).toEqual(arb('min(var(--a-b) - 1px, ease-in-out)'));
    expect(parse('w-[calc(var(--a,1px)/2)]')?.value).toEqual(arb('calc(var(--a,1px) / 2)'));
  });

  it('keeps the underscores of url(, in any case', () => {
    expect(parse('bg-[URL(a_b.png)]')?.value).toEqual(arb('URL(a_b.png)'));
    expect(parse('bg-[url(a_b.png)_x]')?.value).toEqual(arb('url(a_b.png) x'));
  });

  it('parses data types', () => {
    expect(parse('bg-[length:200px]')?.value).toEqual(arb('200px', 'length'));
    expect(parse('bg-[nope:200px]')?.value).toEqual(arb('nope:200px'));
  });

  it('parses arbitrary properties', () => {
    expect(parse('[mask-type:luminance]')).toMatchObject({
      root: '',
      value: null,
      property: { name: 'mask-type', value: 'luminance' },
    });
    expect(parse('hover:[--x:1_2]!')).toMatchObject({
      variants: ['hover'],
      important: true,
      property: { name: '--x', value: '1 2' },
    });
    expect(parse('[color:red;}a{x:y]')).toBeNull();
  });

  it('keeps bracketed variants whole', () => {
    expect(parse('[&>*]:p-4')?.variants).toEqual(['[&>*]']);
  });

  it('parses a bare root', () => {
    expect(parse('flex')).toMatchObject({ root: 'flex', value: null, modifier: null });
  });

  it('prefers the longest root', () => {
    expect(parse('inset-x-2')).toMatchObject({ root: 'inset-x', value: named('2') });
  });

  it('takes a trailing % in a named value, and only there', () => {
    expect(parse('p-50%')).toMatchObject({ root: 'p', value: named('50%') });
    expect(parse('p-5%0')).toBeNull();
    expect(parse('p-%')).toBeNull();
  });

  it.each([
    '',
    'hover:',
    'p-',
    '-',
    '[',
    'w-[',
    'bg-red-500/',
    'nope-4',
    'md:',
    'p-4!!',
    '::p-4',
    ':p-4',
    'bg-[red;}body{display:none]',
    'w-[1px}]',
    "content-['a'}']",
    'w-1/2/50',
    '-flex',
    'p-4$',
    'w-[a]b',
    'w-[a]]',
    'w-[<b>]',
    'w-[a@b]',
    'w-(--)',
    'w-(--a b)',
    '-[color:red]',
    'bg-/50',
    'w-[a/*b]',
    "bg-[url(x'()}body{display:none}')]",
    "bg-[URL(x'()}body{display:none}')]",
    "bg-[u\\72l(x'()}body{display:none}')]",
    "bg-[u\\72 l(x'()}body{display:none}')]",
    'bg-[url(</style><img/src=x/onerror=alert`1`>)]',
    'bg-[url(a;b)]',
    'bg-[url(a}b)]',
    '[x:url(a{b)]',
    'bg-[url(a@b)]',
    'bg-[url(a/*b)]',
    "bg-red-500/[url(x'()}body{x:y}')]",
    "[mask-image:url(x'()}body{display:none}')]",
    'hover:[a:b]c',
    'text-[\0]',
    'text-[a\tb]',
    "content-['a\x01']",
    'w-[a\\\x7f]',
    '[color:\x1f]',
  ])('returns null for %j', (c) => {
    expect(parse(c)).toBeNull();
  });
});

describe('validArbitrary', () => {
  it.each([
    'a;b',
    '{x}',
    'a}',
    'a{',
    '(a',
    'a)',
    '[a',
    'a]',
    '(]',
    "'a",
    '"a',
    'a\\\nb',
    'a\\',
    '<',
    'a@b',
    '',
    'a/*b',
  ])('rejects %j', (v) => expect(validArbitrary(v)).toBe(false));
  it.each([
    "'a;b'",
    'calc(100%-1rem)',
    'url(a.png)',
    '"a}b"',
    "'a\\'b'",
    '#fff',
    '50%',
    'a,b',
    'url(a/b.png)',
    "url('a b.png')",
    'url("x")',
    'url( a.png )',
    'a(b)',
  ])('accepts %j', (v) => expect(validArbitrary(v)).toBe(true));
});
