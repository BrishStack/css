import { expect, test } from 'vitest';
import { compile } from '../../src/compile.js';

test('.spinner is a still drop with one part running around it', () => {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(compile('@import "@brishstack/css";', { candidates: ['spinner'] }).css);
  document.adoptedStyleSheets = [sheet];
  const el = document.body.appendChild(document.createElement('span'));
  el.className = 'spinner';
  try {
    const style = getComputedStyle(el);
    expect([el.offsetWidth, el.offsetHeight]).toEqual([20, 20]);
    expect(style.animationName).toBe('none');
    expect(style.borderBottomRightRadius).not.toBe(style.borderTopLeftRadius);
    const [run, ...others] = document.getAnimations() as [Animation, ...Animation[]];
    expect(others).toEqual([]);
    expect((run.effect as KeyframeEffect).pseudoElement).toBe('::before');
    expect(run.effect?.getComputedTiming().duration).toBe(1100);
    document.documentElement.dir = 'rtl';
    expect(style.borderBottomLeftRadius).not.toBe(style.borderTopLeftRadius);
  } finally {
    document.documentElement.removeAttribute('dir');
    document.adoptedStyleSheets = [];
    el.remove();
  }
});
