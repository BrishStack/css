import type { Registry } from '../registry.js';
import { color, isMultiple, keys } from './values.js';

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

/** Tailwind's colour at an alpha: `color-mix` for currentcolor, relative oklab for the rest. */
function withAlpha(c: string, alpha: string): string {
  const a = Number.isNaN(Number(alpha)) ? alpha : `${Number(alpha) * 100}%`;
  if (!c.startsWith('current')) return `oklab(from ${c} l a b / ${a})`;
  return a === '100%' ? c : `color-mix(in oklab, ${c} ${a}, transparent)`;
}

/**
 * Wrap each layer's colour in var(--bs-shadow-color, …), as Tailwind does; currentcolor when a layer has
 * none. With an alpha, the fallback colour takes it.
 */
function colorable(shadow: string, alpha?: string): string {
  const wrap = (c: string) => `var(--bs-shadow-color, ${alpha ? withAlpha(c, alpha) : c})`;
  return split(shadow, ',')
    .map((layer) => {
      const parts = split(layer, ' ');
      if (parts.length === 1 && /^var\(/.test(layer)) return layer;
      let i = parts.length - 1;
      while (i >= 0 && (parts[i] === 'inset' || /^[-+.\d]|^calc\(/.test(parts[i] as string))) i--;
      if (i < 0) return `${layer} ${wrap('currentcolor')}`;
      parts[i] = wrap(parts[i] as string);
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
      const m = c.modifier;
      const alpha = m && (m.kind === 'arbitrary' ? m.value : isMultiple(m.value) ? `${m.value}%` : undefined);
      let shadow: string | undefined;
      if (!v) shadow = theme.get('--shadow');
      else if (v.kind === 'arbitrary') {
        // shortcut: a bare word but `none` or a CSS-wide keyword is a named colour, as Tailwind's colour test finds
        const word = /^[a-z]+$/i.test(v.value) && !/^(?:none|inherit|initial|unset|revert)$/.test(v.value);
        const isColour = v.dataType
          ? v.dataType === 'color'
          : word || /^#|^(?:rgba?|hsla?|hwb|color|(?:ok)?(?:lab|lch)|light-dark|color-mix)\(/i.test(v.value);
        if (!isColour) shadow = v.value;
      } else if (v.value === 'none' || v.value === 'inherit' || v.value === 'initial') {
        if (m) return null;
        return v.value === 'none'
          ? [
              ['--bs-shadow', '0 0 #0000'],
              ['box-shadow', BOX_SHADOW],
            ]
          : [['--bs-shadow-color', v.value]];
      } else if (v.value === 'inner') shadow = 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)';
      else shadow = theme.resolveValue(['--shadow'], v.value);
      if (shadow === undefined) {
        const out = color(c, theme);
        return out ? [['--bs-shadow-color', `color-mix(in oklab, ${out} var(--bs-shadow-alpha), transparent)`]] : null;
      }
      if (!shadow || (m && !alpha)) return null;
      return [
        ...(alpha ? [['--bs-shadow-alpha', alpha] as [string, string]] : []),
        ['--bs-shadow', shadow === '0 0 #0000' || shadow === 'none' ? shadow : colorable(shadow, alpha ?? undefined)],
        ['box-shadow', BOX_SHADOW],
      ];
    },
    {
      modifier: true,
      values: ['', 'none', 'inner', 'inherit', 'initial', ...keys('--shadow'), 'black', 'red-500', 'current'],
      atProperties: SHADOW_GROUP,
    },
  );
}
