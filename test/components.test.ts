import { describe, expect, it } from 'vitest';
import { COMPONENTS, compile, componentNames } from '../src/index.js';

const base = '@import "@brishstack/css";';

describe('built-in components', () => {
  it('emits every built-in component in @layer bs.components when used', () => {
    const names = componentNames();
    expect(names.length).toBeGreaterThanOrEqual(30);
    const { css, classes, warnings } = compile(base, { candidates: names });
    expect(warnings).toEqual([]);
    expect(classes).toEqual(names);
    const start = css.indexOf('@layer bs.components');
    expect(start).toBeGreaterThan(-1);
    const compBlock = css.slice(start);
    for (const name of names) {
      expect(compBlock).toContain(`.${name}`);
    }
  });

  it('emits no component rules when none are requested', () => {
    const { css } = compile(base, { candidates: ['p-4'] });
    expect(css).not.toContain('@layer bs.components {');
  });

  it('places utilities after components so utilities override them', () => {
    const { css, classes, warnings } = compile(base, { candidates: ['btn', 'btn-primary', 'px-8'] });
    expect(warnings).toEqual([]);
    expect(classes).toEqual(['btn', 'btn-primary', 'px-8']);
    expect(css.indexOf('@layer bs.components')).toBeLessThan(css.indexOf('@layer bs.utilities'));
    expect(css).toContain('.btn:hover');
    expect(css).toContain('.btn:focus-visible');
    expect(css).toContain('.btn:disabled');
    expect(css).toContain('.btn-primary');
    expect(css).toContain('.px-8');
  });

  it('pulls used theme tokens and @keyframes for components', () => {
    const { css } = compile(`${base}\n@theme { --radius-md: 0.75rem; }`, { candidates: ['btn', 'skeleton'] });
    expect(css).toContain('--radius-md: 0.75rem');
    expect(css).toContain('@keyframes pulse');
  });

  it('keeps component rules flat without CSS nesting', () => {
    for (const [name, def] of Object.entries(COMPONENTS)) {
      expect(def.rules.length, name).toBeGreaterThan(0);
      for (const r of def.rules) {
        for (const [p, v] of r.declarations) {
          expect(p).not.toContain('&');
          expect(v).not.toContain('{');
        }
      }
    }
  });

  it('suggests close component names for typos', () => {
    const { warnings } = compile(base, { candidates: ['cardd'] });
    expect(warnings).toEqual(['Unknown class "cardd" (did you mean "card"?)']);
  });
});

describe('@component directive', () => {
  it('defines a custom component inside @layer bs.components', () => {
    const input = `${base}\n@component pill { display: inline-flex; padding: 0.25rem 0.75rem; border-radius: 9999px; }`;
    const { css, classes, warnings } = compile(input, { candidates: ['pill', 'bg-cobalt-500'] });
    expect(warnings).toEqual([]);
    expect(classes).toEqual(['pill', 'bg-cobalt-500']);
    const start = css.indexOf('@layer bs.components');
    const utilStart = css.indexOf('@layer bs.utilities');
    expect(css.slice(start, utilStart)).toContain('.pill');
    expect(css.slice(start, utilStart)).toContain('border-radius: 9999px');
  });

  it('warns on invalid @component names', () => {
    const { warnings } = compile(`${base}\n@component BadName { color: red; }`);
    expect(warnings).toEqual(['Invalid @component "BadName"']);
  });

  it('lets a @component override a built-in component', () => {
    const input = `${base}\n@component btn { padding: 1rem; }`;
    const { css, warnings } = compile(input, { candidates: ['btn'] });
    expect(warnings).toEqual([]);
    const start = css.indexOf('@layer bs.components');
    const utilStart = css.indexOf('@layer bs.utilities');
    const compBlock = css.slice(start, utilStart);
    expect(compBlock).toContain('padding: 1rem');
    expect(compBlock).not.toContain('inline-flex');
  });

  it('flattens nested &:hover and &:focus-visible blocks inside @component', () => {
    const input = `${base}\n@component pill-btn { padding: 0.5rem 1rem; &:hover { opacity: 0.9; } &:focus-visible { outline: 2px solid blue; } }`;
    const { css, warnings } = compile(input, { candidates: ['pill-btn'] });
    expect(warnings).toEqual([]);
    expect(css).toContain('.pill-btn {');
    expect(css).toContain('.pill-btn:hover {');
    expect(css).toContain('.pill-btn:focus-visible {');
    expect(css).not.toContain('&:hover');
  });
});

describe('spinner', () => {
  it('runs around a drop, slower with reduced motion, and asks for no picture a strict page refuses', () => {
    const { css, warnings } = compile(base, { candidates: ['spinner'], minify: true });
    expect(warnings).toEqual([]);
    expect(css).toContain('.spinner::before{');
    expect(css).toContain('@keyframes spin');
    expect(css).toMatch(/@media \(prefers-reduced-motion: ?reduce\)\{\.spinner::before\{animation-duration:3s\}\}/);
    expect(css).not.toContain('url(');
  });

  it('is still one class to replace', () => {
    const { css } = compile(`${base}\n@component spinner { color: red; }`, { candidates: ['spinner'] });
    expect(css).not.toContain('prefers-reduced-motion');
  });
});

describe('component classes follow the theme', () => {
  it('use no palette colour or fixed colour, only theme values', () => {
    expect(JSON.stringify(COMPONENTS)).not.toMatch(/--color-[a-z]+-\d|#[0-9a-f]{3}/);
  });

  it('change with one theme value', () => {
    const { css } = compile('@import "@brishstack/css";\n@theme { --color-primary: #123456; }', {
      candidates: ['btn', 'btn-primary', 'bg-primary'],
    });
    expect(css).toContain('--color-primary: #123456');
    expect(css).toContain('var(--color-primary)');
  });
});
