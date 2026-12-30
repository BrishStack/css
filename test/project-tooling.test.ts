import { describe, expect, it } from 'vitest';
import { createTooling, getCompletions, getHover } from '../src/tooling.js';

const CSS = `
@import "@brishstack/css";
@theme { --color-brand: #1c6ea8; --color-brand-soft: var(--color-brand); --text-huge: 9rem; }
@utilities { .content-auto { content-visibility: auto; } }
@components { .ticket { padding: 1rem; &:hover { color: red; } } }
@variants { wide (@media (min-width: 100rem)); }
.kit-chip { color: green; }
`;
const project = createTooling(CSS);
const labels = (typed: string, limit?: number) => project.complete(typed, limit).map((item) => item.label);

describe('editor help that knows the stylesheet of the project', () => {
  it('suggests its colours, sizes and classes', () => {
    expect(labels('bg-br')).toEqual(expect.arrayContaining(['bg-brand', 'bg-brand-soft']));
    expect(labels('ring-br')).toContain('ring-brand');
    expect(labels('text-hu')).toEqual(['text-huge']);
    expect(labels('content-au')).toEqual(['content-auto']);
    expect(project.complete('tick')).toEqual([{ label: 'ticket', kind: 'component' }]);
    expect(getCompletions('bg-br')).toEqual([]);
  });

  it('names nothing that does not exist, and nothing twice', () => {
    const all = labels('').filter((label) => !label.endsWith(':'));
    expect(new Set(all).size).toBe(all.length);
    for (const name of all.filter((label) => /brand|huge/.test(label)))
      expect(project.hover(name), name).not.toBeNull();
  });

  it('suggests after variants, and the variants themselves', () => {
    expect(labels('md:hover:bg-br')).toContain('md:hover:bg-brand');
    expect(labels('wide:fle')).toContain('wide:flex');
    expect(labels('hov')).toEqual(['hover:']);
    expect(labels('md:wid')).toEqual(['md:wide:']);
    expect(labels('nonsense:fle')).toEqual([]);
    expect(labels('bg-[a:')).toEqual([]);
    expect(labels('md:', 3)).toHaveLength(3);
    // No component takes a variant, no variant stands twice, and nothing follows what must be last.
    expect(labels('md:tick')).toEqual([]);
    expect(labels('md:md')).toEqual([]);
    expect(labels('before:hov')).toEqual([]);
  });

  it('gives the colour of a class', () => {
    const color = (name: string) => project.color(name);
    expect(color('bg-brand')).toEqual({ value: '#1c6ea8', alpha: 1 });
    expect(color('md:hover:text-brand-soft/50')).toEqual({ value: '#1c6ea8', alpha: 0.5 });
    expect(color('bg-[#0a6b4f]')).toEqual({ value: '#0a6b4f', alpha: 1 });
    expect(color('bg-white')?.value).toBeTruthy();
    for (const name of ['p-4', 'text-lg', 'ticket', 'btn', 'bg-transparent', 'kit-chip', 'constructor'])
      expect(color(name), name).toBeNull();
    expect(project.complete('bg-brand').find(({ label }) => label === 'bg-brand')?.color?.value).toBe('#1c6ea8');
  });

  it('explains its classes, without the other rules of the stylesheet', () => {
    expect(project.hover('bg-brand')?.css).toContain('var(--color-brand)');
    expect(project.hover('ticket')).toMatchObject({ kind: 'component' });
    expect(project.hover('wide:content-auto')?.css).toContain('min-width: 100rem');
    expect(project.hover('p-4')?.css).not.toContain('kit-chip');
    expect(project.hover('kit-chip')).toBeNull();
  });

  it('calls only a wrong name a mistake, and says what it should be', () => {
    const text = '<p class="bg-brand ticket kit-chip wide:flex md:flexx tikcet"></p>';
    expect(project.diagnose(text)).toEqual([
      expect.objectContaining({ className: 'md:flexx', start: text.indexOf('md:flexx'), suggestion: 'md:flex' }),
      expect.objectContaining({ className: 'tikcet' }),
    ]);
    expect(project.diagnose(text)).toHaveLength(2);
    expect(project.diagnose('<p class="hover:bg-brandd">')[0]).toMatchObject({
      suggestion: 'hover:bg-brand',
      message: 'Unknown class "hover:bg-brandd" (did you mean "hover:bg-brand"?)',
    });
  });

  it('sorts its classes', () => {
    expect(project.sort('md:p-4 bg-brand mine flex ticket')).toMatch(/^mine ticket /);
  });

  it('keeps component classes in the order in which they are written', () => {
    expect(project.sort('p-4 card btn')).toBe('card btn p-4');
    expect(project.sort('toggle btn btn-sm')).toBe('toggle btn btn-sm');
  });

  it('gives only plain colours, as an editor writes them into its own page', () => {
    const color = (value: string) =>
      createTooling(`@import "@brishstack/css"; @theme { --color-a: ${value}; }`).color('bg-a');
    for (const value of [
      'red',
      '#fff',
      'rgb(1 2 3 / 50%)',
      'color-mix(in srgb, rgb(1 2 3) 50%, white)',
      'light-dark(#fff, #000)',
    ])
      expect(color(value)?.value, value).toBe(value);
    for (const value of [
      'url([);background-image:url(https://x.example/p.png);x:]',
      'url(x.png)',
      'rgb(1 2 3) url(x)',
      'color-mix(in srgb, url(//x), red)',
      'red "',
    ])
      expect(color(value), value).toBeNull();
  });

  it('stays quick with a value that grows, and with many names from elsewhere', () => {
    const grows = createTooling(`@import "@brishstack/css"; @theme { --color-a: ${'var(--color-a) '.repeat(20)}; }`);
    expect(grows.color('bg-a')).toBeNull();
    const text = `<p class="${Array.from({ length: 1000 }, (_, i) => `product-wrap-${i}x`).join(' ')}">`;
    project.diagnose(text);
    const start = performance.now();
    project.diagnose(text);
    expect(performance.now() - start).toBeLessThan(200);
  });

  it('follows a prefix', () => {
    const tool = createTooling('@import "@brishstack/css" prefix(bs);');
    expect(tool.complete('bs:fle').map(({ label }) => label)).toContain('bs:flex');
    expect(tool.complete('fle')).toEqual([]);
    expect(tool.complete('b', 99_999).map(({ label }) => label)).toContain('bs:flex');
    expect(tool.complete('bs:md:fle').map(({ label }) => label)).toContain('bs:md:flex');
    expect(tool.diagnose('<p class="flexx bs:flexx">').map(({ className }) => className)).toEqual(['bs:flexx']);
    expect(tool.diagnose('<p class="bs:md:flexx">')[0]?.suggestion).toBe('bs:md:flex');
    expect(tool.color('bs:bg-white')).not.toBeNull();
  });

  it('is silent in a stylesheet that does not use the package', () => {
    const tool = createTooling('.a { color: red; }');
    expect([tool.complete('fle'), tool.hover('flex'), tool.diagnose('<p class="flexx">')]).toEqual([[], null, []]);
  });

  it('leaves the functions without a project as they were', () => {
    expect(getCompletions('hov')).toEqual([]);
    expect(getHover('bg-brand')).toBeNull();
  });
});
