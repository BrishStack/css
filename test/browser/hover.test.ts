import { expect, test } from 'vitest';
import { userEvent } from 'vitest/browser';
import { compile } from '../../src/compile.js';

const canvas = document
  .createElement('canvas')
  .getContext('2d', { willReadFrequently: true }) as CanvasRenderingContext2D;
function luminance(color: string): number {
  canvas.fillStyle = color;
  canvas.fillRect(0, 0, 1, 1);
  const [r = 0, g = 0, b = 0] = [...canvas.getImageData(0, 0, 1, 1).data].map((v) =>
    v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

const hues = 'chili clay mango turmeric moss leaf jade lagoon river cobalt dusk iris plum orchid lotus'.split(' ');

test.each(['btn-primary', 'btn-danger', 'btn-secondary'])('%s keeps its text readable on hover', async (name) => {
  const role = { 'btn-primary': 'primary', 'btn-danger': 'danger', 'btn-secondary': 'quiet' }[name];
  const button = document.body.appendChild(document.createElement('button'));
  button.className = `btn ${name}`;
  button.textContent = 'Save';
  const sheet = new CSSStyleSheet();
  document.adoptedStyleSheets = [sheet];
  try {
    for (const hue of hues) {
      const { css } = compile(
        `@import "@brishstack/css";\n@theme { --color-${role}: var(--color-${hue}-600); --default-transition-duration: 0s; }`,
        { candidates: ['btn', name] },
      );
      sheet.replaceSync(css);
      await userEvent.unhover(button);
      const rest = getComputedStyle(button).backgroundColor;
      await userEvent.hover(button);
      const { color, backgroundColor } = getComputedStyle(button);
      expect(contrast(color, backgroundColor), hue).toBeGreaterThanOrEqual(4.5);
      expect(contrast(rest, backgroundColor), hue).toBeGreaterThan(1.1);
    }
  } finally {
    document.adoptedStyleSheets = [];
    button.remove();
  }
});
