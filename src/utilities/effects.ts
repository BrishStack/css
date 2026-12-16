import type { Registry } from '../registry.js';
import { isMultiple, keys } from './values.js';

const SHADOW_GROUP = [
  '--bs-shadow',
  '--bs-shadow-color',
  '--bs-shadow-alpha',
  '--bs-inset-shadow',
  '--bs-inset-shadow-color',
  '--bs-inset-shadow-alpha',
  '--bs-ring-color',
  '--bs-ring-shadow',
  '--bs-inset-ring-color',
  '--bs-inset-ring-shadow',
  '--bs-ring-inset',
  '--bs-ring-offset-width',
  '--bs-ring-offset-color',
  '--bs-ring-offset-shadow',
];
const BOX_SHADOW =
  'var(--bs-inset-shadow), var(--bs-inset-ring-shadow), var(--bs-ring-offset-shadow), var(--bs-ring-shadow), var(--bs-shadow)';

/** Split at top-level occurrences of `sep` (outside parentheses). */
function split(s: string, sep: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') depth--;
    else if (s[i] === sep && depth === 0) {
      out.push(s.slice(from, i));
      from = i + 1;
    }
  }
  return [...out, s.slice(from)].map((p) => p.trim()).filter(Boolean);
}

/** Wrap each layer's colour in var(--bs-shadow-color, …), as Tailwind does; currentcolor when a layer has none. */
function colorable(shadow: string): string {
  return split(shadow, ',')
    .map((layer) => {
      const parts = split(layer, ' ');
      if (parts.length === 1 && /^var\(/.test(layer)) return layer;
      let i = parts.length - 1;
      while (i >= 0 && (parts[i] === 'inset' || /^[-+.\d]|^calc\(/.test(parts[i] as string))) i--;
      if (i < 0) return `${layer} var(--bs-shadow-color, currentcolor)`;
      parts[i] = `var(--bs-shadow-color, ${parts[i]})`;
      return parts.join(' ');
    })
    .join(', ');
}

export function effects(r: Registry): void {
  r.functionalUtility(
    'opacity',
    (c) => {
      const v = c.value;
      if (!v) return null;
      if (v.kind === 'arbitrary') return [['opacity', v.value]];
      return isMultiple(v.value) ? [['opacity', `${v.value}%`]] : null;
    },
    { values: ['0', '5', '10', '20', '25', '50', '75', '90', '100'] },
  );

  r.functionalUtility(
    'shadow',
    (c, theme) => {
      const v = c.value;
      let shadow: string | undefined;
      if (!v) shadow = theme.get('--shadow');
      else if (v.kind === 'arbitrary') shadow = v.value;
      else if (v.value === 'none') shadow = '0 0 #0000';
      else if (v.value === 'inner') shadow = 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)';
      else shadow = theme.resolveValue(['--shadow'], v.value);
      if (!shadow) return null;
      return [
        ['--bs-shadow', shadow === '0 0 #0000' || shadow === 'none' ? shadow : colorable(shadow)],
        ['box-shadow', BOX_SHADOW],
      ];
    },
    { values: ['', 'none', 'inner', ...keys('--shadow')], atProperties: SHADOW_GROUP },
  );
}
