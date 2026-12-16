import type { Registry } from '../registry.js';
import { color, isColor, keys } from './values.js';
import { textSize } from './typography.js';

const SPECIAL = ['inherit', 'current', 'transparent'];

export function colors(r: Registry): void {
  const palette = keys('--color');
  const sample = palette.filter((k) => /^(?:black|white|\w+-500)$/.test(k));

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
    { modifier: true, values: [...keys('--text'), ...sample, ...SPECIAL] },
  );

  r.functionalUtility(
    'bg',
    (c, theme) => {
      const v = c.value;
      if (v?.kind === 'arbitrary' && !c.modifier && (v.dataType === 'url' || /^(?:url|[\w-]*gradient)\(/.test(v.value)))
        return [['background-image', v.value]];
      if (v?.kind === 'arbitrary' && !isColor(v)) return null; // shortcut: no bg size or position until needed
      const out = color(c, theme);
      return out ? [['background-color', out]] : null;
    },
    { modifier: true, values: [...palette, ...SPECIAL] },
  );
}
