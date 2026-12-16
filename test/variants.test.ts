import { describe, expect, it } from 'vitest';
import { AT_PROPERTIES } from '../src/registry.js';
import { defaultTheme } from '../src/theme/defaults.js';
import { Theme } from '../src/theme/theme.js';
import { createVariants, type Rule } from '../src/variants.js';

const variants = createVariants();
const theme = () => new Theme(defaultTheme);
const base = (): Rule => ({
  selector: '.x',
  atRules: [],
  declarations: [['padding', '1rem']],
  layer: 'utilities',
  order: [],
});
// Task 6 applies right to left: `md:hover` is hover first, then md.
const run = (stack: string, t = theme()) => {
  let rule: Rule | null = base();
  for (const name of stack.split(':').reverse()) rule = rule && variants.apply(name, rule, t);
  return rule;
};

describe('variants, as Tailwind 4.3.5 writes them', () => {
  it('hover', () => {
    const r = run('hover');
    expect(r?.selector).toBe('.x:hover');
    expect(r?.atRules).toEqual(['@media (hover: hover)']);
  });
  it.each([
    ['focus', ':focus'],
    ['focus-visible', ':focus-visible'],
    ['focus-within', ':focus-within'],
    ['active', ':active'],
    ['visited', ':visited'],
    ['disabled', ':disabled'],
    ['enabled', ':enabled'],
    ['checked', ':checked'],
    ['required', ':required'],
    ['invalid', ':invalid'],
    ['first', ':first-child'],
    ['last', ':last-child'],
    ['only', ':only-child'],
    ['odd', ':nth-child(odd)'],
    ['even', ':nth-child(even)'],
    ['placeholder', '::placeholder'],
  ])('%s', (name, suffix) => {
    const r = run(name);
    expect(r?.selector).toBe(`.x${suffix}`);
    expect(r?.atRules).toEqual([]);
  });
  it('breakpoints write the value in', () => {
    expect(run('md')?.atRules).toEqual(['@media (width >= 48rem)']);
    expect(run('2xl')?.atRules).toEqual(['@media (width >= 96rem)']);
    expect(run('max-md')?.atRules).toEqual(['@media (width < 48rem)']);
    expect(run('md')?.selector).toBe('.x');
  });
  it('a theme override changes the query, and the variable is not marked used', () => {
    const t = theme().extend([['--breakpoint-md', '50rem']]);
    expect(run('md', t)?.atRules).toEqual(['@media (width >= 50rem)']);
    expect(t.used()).toEqual([]);
  });
  it('dark', () => {
    expect(run('dark')?.atRules).toEqual(['@media (prefers-color-scheme: dark)']);
  });
  it('before and after add content, and register --bs-content', () => {
    for (const p of ['before', 'after']) {
      const r = run(p);
      expect(r?.selector).toBe(`.x::${p}`);
      expect(r?.declarations).toEqual([
        ['content', 'var(--bs-content)'],
        ['padding', '1rem'],
      ]);
      expect(r?.atProperties).toEqual(['--bs-content']);
    }
    expect(AT_PROPERTIES['--bs-content']).toBe(
      '@property --bs-content { syntax: "*"; inherits: false; initial-value: ""; }',
    );
  });
  it('md:hover nests md outside hover', () => {
    const r = run('md:hover');
    expect(r?.atRules).toEqual(['@media (width >= 48rem)', '@media (hover: hover)']);
    expect(r?.selector).toBe('.x:hover');
    expect(run('hover:md')?.atRules).toEqual(['@media (hover: hover)', '@media (width >= 48rem)']);
  });
  it('appends each variant order, in Tailwind sort order', () => {
    expect(run('md:hover')?.order).toEqual([variants.order('hover'), variants.order('md')]);
    expect(variants.order('before')).toBeLessThan(variants.order('first'));
    expect(variants.order('hover')).toBeLessThan(variants.order('disabled'));
    expect(variants.order('max-md')).toBeLessThan(variants.order('md'));
    expect(variants.order('md')).toBeLessThan(variants.order('dark'));
  });
  it('puts a later-applied suffix before the ones inside it', () => {
    expect(run('hover:before')?.selector).toBe('.x:hover::before');
    expect(run('focus:after')?.selector).toBe('.x:focus::after');
    expect(run('focus:placeholder')?.selector).toBe('.x:focus::placeholder');
    expect(run('hover:before')?.atRules).toEqual(['@media (hover: hover)']);
  });
  it('rejects a pseudo-class that would follow a pseudo-element', () => {
    for (const s of ['before:hover', 'after:focus', 'placeholder:hover']) expect(run(s)).toBeNull();
  });
  it('rejects a missing breakpoint', () => {
    expect(run('max-foo')).toBeNull();
    expect(run('3xl')).toBeNull();
  });
  it('orders checked before required and invalid', () => {
    expect(variants.order('visited')).toBeLessThan(variants.order('checked'));
    expect(variants.order('checked')).toBeLessThan(variants.order('required'));
    expect(variants.order('required')).toBeLessThan(variants.order('invalid'));
  });
  it('has() and rejection of anything else', () => {
    expect(variants.has('hover')).toBe(true);
    for (const n of ['foo', '[&_}body{x]', 'data-[a;}]', 'max-', '']) {
      expect(variants.has(n)).toBe(false);
      expect(variants.apply(n, base(), theme())).toBeNull();
    }
  });
});
