import { expect, test } from 'vitest';

test('the browser accepts a cascade layer order statement', () => {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync('@layer a, b;');
  expect(sheet.cssRules.length).toBe(1);
});
