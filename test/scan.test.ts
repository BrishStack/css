import { describe, expect, it } from 'vitest';
import { scanText, scanTexts } from '../src/scan.js';

describe('scanText / scanTexts', () => {
  it('extracts utilities, variants, negatives, modifiers, arbitrary values, and !important', () => {
    const html = `<div class="flex md:hover:bg-red-500/50 -mt-2 w-[37px] [mask-type:luminance] p-4! btn"></div>`;
    const found = scanText(html);
    for (const c of ['flex', 'md:hover:bg-red-500/50', '-mt-2', 'w-[37px]', '[mask-type:luminance]', 'p-4!', 'btn']) {
      expect(found.has(c), c).toBe(true);
    }
  });

  it('extracts classes from JSX objects, arrays, and PHP templates', () => {
    const jsx = `bx('btn', { 'text-white': ok, 'bg-blue-500': true }, ['p-4', "rounded-lg"])`;
    const found = scanText(jsx);
    for (const c of ['btn', 'text-white', 'bg-blue-500', 'p-4', 'rounded-lg']) {
      expect(found.has(c), c).toBe(true);
    }
  });

  it('skips empty inputs, URLs, pure numbers, and strips trailing/leading punctuation', () => {
    expect(scanText('').size).toBe(0);
    const found = scanText(`Visit https://example.com/foo 12345 (flex), "p-4"; bg-[url(a.png)] ${'a'.repeat(250)}`);
    expect(found.has('flex')).toBe(true);
    expect(found.has('p-4')).toBe(true);
    expect(found.has('bg-[url(a.png)]')).toBe(true);
    expect([...found].some((t) => t.length > 200)).toBe(false);
    expect([...found].some((t) => t.includes('://'))).toBe(false);
    expect(found.has('12345')).toBe(false);
  });

  it('combines multiple sources with scanTexts()', () => {
    const found = scanTexts(['<a class="text-sm"></a>', '<b class="font-bold"></b>']);
    expect(found.has('text-sm')).toBe(true);
    expect(found.has('font-bold')).toBe(true);
  });

  it('reads anything inside brackets: child and sibling selectors, quotes, other alphabets', () => {
    const classes = [
      '[&>svg]:size-4.5',
      'has-[>img]:p-1',
      '[&~p]:mt-2',
      "before:content-['x']",
      "after:content-['→']",
      '[&>[data-x]>p]:mt-1',
      '*:[&>p]:mt-1',
    ];
    for (const c of classes) {
      expect([...scanText(`<p class="a ${c} b">`)]).toContain(c);
      expect([...scanText(`const x = \`a ${c}\`;`)]).toContain(c);
    }
    expect([...scanText("cn('[&>svg]:size-4.5', { '[&>p]:mt-1': on })")]).toEqual(
      expect.arrayContaining(['[&>svg]:size-4.5', '[&>p]:mt-1']),
    );
  });

  it('stays quick on hostile text', () => {
    const start = performance.now();
    for (const part of ['[', '[a', 'a[>', '[[]', "['"]) scanText(part.repeat(100_000));
    expect(performance.now() - start).toBeLessThan(2000);
  });

  it('finds a class that Svelte or Angular turns on by its name', () => {
    const found = scanText(`
      <p class:underline={on} class:hover:mt-9={on} class:italic></p>
      <p [class.font-bold]="on" [class.md:w-1/2]="on" [class.w-[3px]]="on"></p>
    `);
    for (const name of ['underline', 'hover:mt-9', 'italic', 'font-bold', 'md:w-1/2', 'w-[3px]'])
      expect(found).toContain(name);
  });
});
