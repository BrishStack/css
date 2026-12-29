import { afterEach, beforeEach, expect, test } from 'vitest';
import { compile } from '../../src/compile.js';

// The browser's own box, dot, line and arrow follow no theme, so the classes draw all of it.
beforeEach(() => {
  const sheet = new CSSStyleSheet();
  const names = ['checkbox', 'radio', 'toggle', 'range', 'select'];
  sheet.replaceSync(
    compile('@import "@brishstack/css"; @theme { --color-primary: rgb(1 2 3); --radius-corner: 2px; }', {
      candidates: names,
    }).css,
  );
  document.adoptedStyleSheets = [sheet];
});
afterEach(() => {
  document.adoptedStyleSheets = [];
  document.body.replaceChildren();
});

function field(html: string): HTMLInputElement {
  document.body.innerHTML = html;
  return document.body.firstElementChild as HTMLInputElement;
}

test.each(['checkbox', 'radio', 'toggle'])('.%s takes its colour from the theme when it is chosen', (name) => {
  const el = field(`<input type="${name === 'radio' ? 'radio' : 'checkbox'}" class="${name}">`);
  const style = getComputedStyle(el);
  el.style.transition = 'none';
  expect(style.appearance).toBe('none');
  expect(style.backgroundColor).not.toBe('rgb(1, 2, 3)');
  el.checked = true;
  expect(style.backgroundColor).toBe('rgb(1, 2, 3)');
  expect(getComputedStyle(el, '::before').content).toBe('""');
  expect(style.borderBottomRightRadius).not.toBe(style.borderTopLeftRadius);
});

test('.checkbox shows a line for some of several, chosen or not', () => {
  const el = field('<input type="checkbox" class="checkbox">');
  el.indeterminate = true;
  for (const checked of [false, true]) {
    el.checked = checked;
    el.indeterminate = true;
    const mark = getComputedStyle(el, '::before');
    expect([mark.borderTopWidth, mark.borderRightWidth, mark.rotate]).toEqual(['2px', '0px', 'none']);
  }
});

test('.range and .select fill their place, and turn with the direction', () => {
  const range = field('<input type="range" class="range">');
  expect(range.offsetWidth).toBe(document.body.clientWidth);
  const start = () => getComputedStyle(range).getPropertyValue('--range-start');
  const before = start();
  range.dir = 'rtl';
  expect(start()).not.toBe(before);

  const select = field('<select class="select"><option>Assam</option></select>');
  const style = getComputedStyle(select);
  expect(style.appearance).toBe('none');
  const at = style.backgroundPosition;
  select.dir = 'rtl';
  expect(style.backgroundPosition).not.toBe(at);
  select.setAttribute('size', '3');
  expect(style.backgroundImage).toBe('none');
});
