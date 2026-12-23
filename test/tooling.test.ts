import { describe, expect, it } from 'vitest';
import { compile } from '../src/compile.js';
import { bx } from '../src/merge.js';
import { prettierPlugin, sortMarkupClasses } from '../src/prettier.js';
import { getCompletions, getDiagnostics, getHover, sortClasses } from '../src/tooling.js';

describe('editor tooling', () => {
  it('sorts classes deterministically: unknown first, components, then utilities in cascade order', () => {
    expect(sortClasses('')).toBe('');
    expect(sortClasses('flex')).toBe('flex');
    const sorted = sortClasses('md:p-4 custom-cls p-2 flex btn');
    expect(sorted.startsWith('custom-cls btn ')).toBe(true);
    expect(sorted.indexOf('flex')).toBeLessThan(sorted.indexOf('p-2'));
    expect(sorted.indexOf('p-2')).toBeLessThan(sorted.indexOf('md:p-4'));
  });

  it('provides utility and component completions filtered by prefix and limit', () => {
    const btns = getCompletions('btn');
    expect(btns.some((c) => c.label === 'btn' && c.kind === 'component')).toBe(true);
    expect(btns.some((c) => c.label === 'btn-primary' && c.kind === 'component')).toBe(true);

    const limited = getCompletions('', 5);
    expect(limited).toHaveLength(5);
    expect(getCompletions('zzzzzznotfound')).toEqual([]);
  });

  it('returns compiled CSS hover info for utilities and components, null for unknown', () => {
    expect(getHover('')).toBeNull();
    expect(getHover('notarealclass')).toBeNull();

    const util = getHover('p-4');
    expect(util?.kind).toBe('utility');
    expect(util?.css).toContain('padding: calc(var(--spacing) * 4)');

    const cmp = getHover('btn');
    expect(cmp?.kind).toBe('component');
    expect(cmp?.css).toContain('.btn');
  });

  it('reports unknown classes in class/className attributes with offsets and suggestions', () => {
    const html = `<div class="flex flxe" className='cardd btn'></div>`;
    const diags = getDiagnostics(html);
    expect(diags).toHaveLength(2);
    expect(diags[0]?.className).toBe('flxe');
    expect(html.slice(diags[0]?.start, diags[0]?.end)).toBe('flxe');
    expect(diags[1]?.className).toBe('cardd');
    expect(diags[1]?.message).toContain('did you mean "card"?');
  });
});

describe('prettier class sorter', () => {
  it('sorts static class and className attributes without altering other markup', () => {
    const input = `<button class="p-4 flex btn" className='text-sm custom font-bold'>Click</button>`;
    const output = sortMarkupClasses(input);
    expect(output).toContain('class="btn flex p-4"');
    expect(output).toContain("className='custom ");
    expect(output).toContain('Click</button>');
    expect(prettierPlugin.name).toBe('@brishstack/css/prettier');
    expect(prettierPlugin.sortClasses('p-4 flex')).toBe('flex p-4');
  });
});

describe('class names that are also JavaScript object keys', () => {
  it('are unknown classes, not components', () => {
    for (const name of ['constructor', 'toString', 'valueOf', 'hasOwnProperty', '__proto__']) {
      expect(getHover(name), name).toBeNull();
      expect(compile('@import "@brishstack/css";', { candidates: [name] }).classes, name).toEqual([]);
    }
    expect(sortClasses('p-4 constructor flex')).toBe('constructor flex p-4');
    expect(bx('constructor p-4 p-2')).toBe('constructor p-2');
  });
});
