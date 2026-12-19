import { expect, test } from 'vitest';
import { compile } from '../../src/compile.js';

test('the browser accepts a cascade layer order statement', () => {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync('@layer a, b;');
  expect(sheet.cssRules.length).toBe(1);
});

test('utilities in bs.utilities override components in bs.components', () => {
  const { css } = compile('@import "@brishstack/css";', { candidates: ['btn', 'btn-primary', 'px-8'] });
  const host = document.createElement('div');
  document.body.append(host);
  const root = host.attachShadow({ mode: 'open' });
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  root.adoptedStyleSheets = [sheet];
  const el = document.createElement('button');
  el.className = 'btn btn-primary px-8';
  root.append(el);
  const style = getComputedStyle(el);
  expect(style.display).toBe('inline-flex');
  expect(style.paddingInlineStart).toBe('32px');
  expect(style.paddingInlineEnd).toBe('32px');
  host.remove();
});
