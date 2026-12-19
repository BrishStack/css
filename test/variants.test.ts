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
  it('a theme override changes the query', () => {
    const t = theme().extend([['--breakpoint-md', '50rem']]);
    expect(run('md', t)?.atRules).toEqual(['@media (width >= 50rem)']);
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
    for (const n of ['foo', '[&_}body{x]', 'data-[a;}]', 'max-', '', 'group-hover/bad name', '@md/bad name']) {
      expect(variants.has(n)).toBe(false);
      expect(variants.apply(n, base(), theme())).toBeNull();
    }
  });
  it('supports the full M3 variant set', () => {
    expect(run('*')?.selector).toBe(':is(.x > *)');
    expect(run('**')?.selector).toBe(':is(.x *)');
    expect(run('group-hover')?.selector).toBe(':is(:where(.group):hover .x)');
    expect(run('group-hover')?.atRules).toEqual(['@media (hover: hover)']);
    expect(run('group-hover/card')?.selector).toBe(':is(:where(.group\\/card):hover .x)');
    expect(run('peer-checked/nav')?.selector).toBe(':is(:where(.peer\\/nav):checked ~ .x)');
    expect(run('not-hover')?.selector).toBe('.x:not(:hover)');
    expect(run('not-supports-gap')?.atRules).toEqual(['@supports not (gap: var(--bs))']);
    expect(run('in-focus')?.selector).toBe(':where(:focus) .x');
    expect(run('has-[>img]')?.selector).toBe('.x:has(>img)');
    expect(run('aria-checked')?.selector).toBe('.x[aria-checked="true"]');
    expect(run('aria-[sort=ascending]')?.selector).toBe('.x[aria-sort="ascending"]');
    expect(run('data-[open]')?.selector).toBe('.x[data-open]');
    expect(run('data-[state=active]')?.selector).toBe('.x[data-state="active"]');
    expect(run('nth-2')?.selector).toBe('.x:nth-child(2)');
    expect(run('nth-last-[2n+1]')?.selector).toBe('.x:nth-last-child(2n+1)');
    expect(run('nth-of-type-odd')?.selector).toBe('.x:nth-of-type(odd)');
    expect(run('nth-last-of-type-even')?.selector).toBe('.x:nth-last-of-type(even)');
    expect(run('supports-gap')?.atRules).toEqual(['@supports (gap: var(--bs))']);
    expect(variants.apply('supports-[display:grid]', base(), theme())?.atRules).toEqual(['@supports (display:grid)']);
    expect(run('min-[320px]')?.atRules).toEqual(['@media (width >= 320px)']);
    expect(run('max-[640px]')?.atRules).toEqual(['@media (width < 640px)']);
    expect(run('max-[invalid]')?.atRules).toBeUndefined();
    expect(run('@sm')?.atRules).toEqual(['@container (width >= 24rem)']);
    expect(run('@md/sidebar')?.atRules).toEqual(['@container sidebar (width >= 28rem)']);
    expect(run('@min-[400px]')?.atRules).toEqual(['@container (width >= 400px)']);
    expect(run('@max-lg')?.atRules).toEqual(['@container (width < 32rem)']);
    expect(run('ltr')?.selector).toBe('.x:where(:dir(ltr), [dir="ltr"], [dir="ltr"] *)');
    expect(run('rtl')?.selector).toBe('.x:where(:dir(rtl), [dir="rtl"], [dir="rtl"] *)');
    expect(run('motion-safe')?.atRules).toEqual(['@media (prefers-reduced-motion: no-preference)']);
    expect(run('motion-reduce')?.atRules).toEqual(['@media (prefers-reduced-motion: reduce)']);
    expect(run('contrast-more')?.atRules).toEqual(['@media (prefers-contrast: more)']);
    expect(run('portrait')?.atRules).toEqual(['@media (orientation: portrait)']);
    expect(run('landscape')?.atRules).toEqual(['@media (orientation: landscape)']);
    expect(run('starting')?.atRules).toEqual(['@starting-style']);
    expect(run('print')?.atRules).toEqual(['@media print']);
    expect(run('forced-colors')?.atRules).toEqual(['@media (forced-colors: active)']);
    expect(run('inverted-colors')?.atRules).toEqual(['@media (inverted-colors: inverted)']);
    expect(run('pointer-coarse')?.atRules).toEqual(['@media (pointer: coarse)']);
    expect(run('any-pointer-fine')?.atRules).toEqual(['@media (any-pointer: fine)']);
    expect(run('noscript')?.atRules).toEqual(['@media (scripting: none)']);
    expect(run('[&>p]')?.selector).toBe('.x>p');
    expect(run('[@media(print)]')?.atRules).toEqual(['@media(print)']);
    expect(run('first-letter')?.selector).toBe('.x::first-letter');
    expect(run('file')?.selector).toBe('.x::file-selector-button');
    expect(run('open')?.selector).toBe('.x:is([open], :popover-open, :open)');
    expect(run('inert')?.selector).toBe('.x:is([inert], [inert] *)');
    expect(run('group-aria-checked')?.selector).toBe(':is(:where(.group)[aria-checked="true"] .x)');
    expect(run('peer-data-[open]')?.selector).toBe(':is(:where(.peer)[data-open] ~ .x)');
    expect(run('not-aria-checked')?.selector).toBe('.x:not([aria-checked="true"])');
    expect(run('not-data-[open]')?.selector).toBe('.x:not([data-open])');
    expect(run('in-[.card]')?.selector).toBe(':where(.card) .x');
    expect(run('has-focus')?.selector).toBe('.x:has(:focus)');
    expect(variants.apply('not-supports-[display:grid]', base(), theme())?.atRules).toEqual([
      '@supports not (display:grid)',
    ]);
    expect(run('@max-[500px]')?.atRules).toEqual(['@container (width < 500px)']);
    expect(run('group-foo')).toBeNull();
    expect(run('not-foo')).toBeNull();
    expect(run('has-foo')).toBeNull();
    expect(run('in-foo')).toBeNull();
    expect(run('nth-foo')).toBeNull();
    expect(run('supports-')).toBeNull();
    expect(run('aria-')).toBeNull();
    expect(run('data-')).toBeNull();
    expect(run('@foo')).toBeNull();
  });
});
