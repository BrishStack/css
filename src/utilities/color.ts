import { type Declaration, type Registry, SORT } from '../registry.js';
import { textSize } from './typography.js';
import { color, isColor, isInteger, keys } from './values.js';

export const SPECIAL = ['inherit', 'current', 'transparent'];

export function colors(r: Registry): void {
  const palette = keys('--color');
  const sample = [...palette.filter((k) => /^(?:black|white|\w+-500)$/.test(k)), ...SPECIAL];

  // `text-*` is a size (typography) or a colour: the size wins, as in Tailwind.
  r.functionalUtility(
    'text',
    (c, theme) => {
      const v = c.value;
      if (!v) return null;
      const size = textSize({ value: v, modifier: c.modifier }, theme);
      if (size || (v.kind === 'arbitrary' && !isColor(v))) return size;
      const out = color(c, theme);
      return out ? [['color', out]] : null;
    },
    { modifier: true, values: [...keys('--text'), ...sample] },
  );

  // Colour only: any arbitrary value is a colour, as in Tailwind.
  const only: Record<string, Declaration[]> = {
    accent: [['accent-color', '']],
    caret: [['caret-color', '']],
    fill: [['fill', '']],
    placeholder: [
      [SORT, 'placeholder-color'],
      ['color', ''],
    ],
  };
  for (const [root, decls] of Object.entries(only))
    r.functionalUtility(
      root,
      (c, theme) => {
        const out = color(c, theme);
        return out ? decls.map(([p, v]) => [p, v || out]) : null;
      },
      { modifier: true, values: sample, ...(root === 'placeholder' && { pseudo: '::placeholder' }) },
    );
  r.staticUtility('accent-auto', [['accent-color', 'auto']]);
  r.staticUtility('fill-none', [['fill', 'none']]);
  r.staticUtility('stroke-none', [['stroke', 'none']]);

  // A colour, or another value Tailwind gives elsewhere: only `stroke` widths are here yet.
  const either: Record<string, string> = {
    stroke: 'stroke',
    decoration: 'text-decoration-color',
    outline: 'outline-color',
    ring: '--bs-ring-color',
    'ring-offset': '--bs-ring-offset-color',
  };
  for (const [root, prop] of Object.entries(either))
    r.functionalUtility(
      root,
      (c, theme) => {
        const v = c.value;
        if (!v) return null;
        if (v.kind === 'arbitrary' ? !isColor(v) : isInteger(v.value)) {
          if (root !== 'stroke' || c.modifier) return null; // shortcut: decoration, outline and ring widths are M2 Tasks 3 and 6
          return [['stroke-width', v.value]];
        }
        const out = color(c, theme);
        return out ? [[prop, out]] : null;
      },
      { modifier: true, values: root === 'stroke' ? [...sample, '0', '1', '2'] : sample },
    );
}
