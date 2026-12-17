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
    { modifier: true, values: [...keys('--text').filter((k) => !k.startsWith('shadow-')), ...sample] },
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

  // A colour or a width: stroke widths are numbers, decoration thicknesses pixels.
  // outline, ring and ring-offset are in edges.ts.
  const either: Record<string, [color: string, width: string, unit: string]> = {
    stroke: ['stroke', 'stroke-width', ''],
    decoration: ['text-decoration-color', 'text-decoration-thickness', 'px'],
  };
  for (const [root, [prop, width, unit]] of Object.entries(either))
    r.functionalUtility(
      root,
      (c, theme) => {
        const v = c.value;
        if (!v) return null;
        if (v.kind === 'arbitrary' ? !isColor(v) : isInteger(v.value)) {
          if (c.modifier) return null;
          return [[width, v.kind === 'arbitrary' ? v.value : `${v.value}${unit}`]];
        }
        const out = color(c, theme);
        return out ? [[prop, out]] : null;
      },
      { modifier: true, values: [...sample, '0', '1', '2'] },
    );
}
