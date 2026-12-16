import { afterEach, describe, expect, it } from 'vitest';
import { compile, escapeClass } from '../../src/index.js';

const load = (classes: string[]) => {
  const { css, warnings } = compile('@import "@brishstack/css";', { candidates: classes });
  expect(warnings).toEqual([]);
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css); // throws on a syntax error the parser cannot recover from
  document.adoptedStyleSheets = [sheet];
  return sheet;
};

function styleRules(rules: CSSRuleList, out: CSSStyleRule[] = []): CSSStyleRule[] {
  for (const r of rules) {
    if (r instanceof CSSStyleRule) out.push(r);
    else if ('cssRules' in r) styleRules((r as CSSGroupingRule).cssRules, out);
  }
  return out;
}

afterEach(() => {
  document.adoptedStyleSheets = [];
  document.body.replaceChildren();
});

describe('selectors match their element', () => {
  it.each(['w-1/2', 'md:hover:p-4', 'w-[37px]', '2xl:p-1', '-mt-2', 'p-0.5', 'top-[calc(100%-1rem)]'])('%s', (raw) => {
    const sheet = load([raw]);
    const el = document.createElement('div');
    el.className = raw;
    document.body.append(el);
    const base = `.${CSS.escape(raw)}`;
    const rule = styleRules(sheet.cssRules).find((r) => r.selectorText.startsWith(base));
    expect(rule, sheet.cssRules.length ? 'rule for the class' : 'parsed rules').toBeDefined();
    // the selector without the variant's pseudo-class is exactly the class selector
    expect(rule?.selectorText.replace(/:hover$/, '')).toBe(base);
    expect(el.matches(rule?.selectorText.replace(/:hover$/, '') as string)).toBe(true);
  });

  it('applies a plain class', () => {
    load(['w-[37px]', '-mt-2']);
    const el = document.createElement('div');
    el.className = 'w-[37px] -mt-2';
    document.body.append(el);
    expect(getComputedStyle(el).width).toBe('37px');
    expect(getComputedStyle(el).marginTop).toBe('-8px');
  });

  it('lets w-2 win over size-4, as Tailwind does', () => {
    load(['w-2', 'size-4']);
    const el = document.createElement('div');
    el.className = 'size-4 w-2';
    document.body.append(el);
    expect(getComputedStyle(el).width).toBe('8px');
    expect(getComputedStyle(el).height).toBe('16px');
  });
});

describe('escapeClass equals CSS.escape', () => {
  it('for every code unit up to U+0200, alone and inside a class', () => {
    for (let c = 0; c < 0x200; c++) {
      const ch = String.fromCharCode(c);
      for (const s of [ch, `-${ch}`, `a${ch}`, `${ch}a`, `-${ch}a`]) expect(escapeClass(s), s).toBe(CSS.escape(s));
    }
  });
  it('for odd strings', () => {
    for (const s of ['', '-', '--', '-1', '1', '😀a', 'a￿', 'p-[a_b]', 'a b'])
      expect(escapeClass(s)).toBe(CSS.escape(s));
  });
});

describe('@property inside the bs.base layer', () => {
  it('registers the property: an invalid value falls back to the initial value', () => {
    load(['shadow-md']);
    const el = document.createElement('div');
    el.style.setProperty('--bs-shadow-alpha', 'red');
    document.body.append(el);
    expect(getComputedStyle(el).getPropertyValue('--bs-shadow-alpha').trim()).toBe('100%');
  });
});
