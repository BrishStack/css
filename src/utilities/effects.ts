import type { Value } from '../parse.js';
import type { Registry } from '../registry.js';
import { color, isMultiple, keys, split } from './values.js';

export const SHADOW_GROUP = [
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
export const BOX_SHADOW =
  'var(--bs-inset-shadow), var(--bs-inset-ring-shadow), var(--bs-ring-offset-shadow), var(--bs-ring-shadow), var(--bs-shadow)';

/** Tailwind's colour at an alpha: `color-mix` for currentcolor, relative oklab for the rest. */
function withAlpha(c: string, alpha: string): string {
  const a = Number.isNaN(Number(alpha)) ? alpha : `${Number(alpha) * 100}%`;
  if (!c.startsWith('current')) return `oklab(from ${c} l a b / ${a})`;
  return a === '100%' ? c : `color-mix(in oklab, ${c} ${a}, transparent)`;
}

const KEYWORDS = new Set(['inset', 'inherit', 'initial', 'revert', 'unset']);
const MATH = new Set(['calc', 'clamp', 'max', 'min', '--spacing']);
const COLOR_FNS = new Set(
  'color color-mix contrast-color device-cmyk hsl hsla hwb lab lch light-dark oklab oklch rgb rgba --alpha'.split(' '),
);

/**
 * Wrap each layer's colour in var(--bs-shadow-color, …), as Tailwind's shadow colour rule does. With an alpha,
 * the fallback colour takes it. In order: keywords are skipped; numbers and math are offsets; the first colour is
 * wrapped; with no colour, fewer than 2 offsets leave the layer as written, no other word appends currentcolor,
 * and exactly one other word (a var()) is wrapped; more are left as written.
 */
export function colorable(shadow: string, alpha?: string, variable = '--bs-shadow-color'): string {
  const wrap = (c: string) => `var(${variable}, ${alpha ? withAlpha(c, alpha) : c})`;
  return split(shadow, ',')
    .map((layer) => {
      const parts = split(layer, ' ');
      let offsets = 0;
      const others: number[] = [];
      for (const [i, part] of parts.entries()) {
        const p = part.toLowerCase();
        if (KEYWORDS.has(p)) continue;
        const fn = /^([\w-]+)\(/.exec(p)?.[1];
        // shortcut: a plain word but none is a colour where Tailwind checks the named colours; fine for valid shadows
        if (fn ? COLOR_FNS.has(fn) : p[0] === '#' || (/^[a-z]+$/.test(p) && p !== 'none')) {
          parts[i] = wrap(part);
          return parts.join(' ');
        }
        if (fn ? MATH.has(fn) : /^-?(?:\d+|\.\d+)/.test(p)) offsets++;
        else others.push(i);
      }
      if (offsets < 2) return layer;
      if (!others.length) return `${layer} ${wrap('currentcolor')}`;
      if (others.length > 1) return layer;
      parts[others[0] as number] = wrap(parts[others[0] as number] as string);
      return parts.join(' ');
    })
    .join(', ');
}

/** Is an arbitrary shadow value a colour (`shadow-[red]`) rather than a shadow? */
export function isShadowColour(v: Value & { kind: 'arbitrary' }): boolean {
  if (v.dataType) return v.dataType === 'color';
  // shortcut: a bare word but `none` or a CSS-wide keyword is a named colour, as Tailwind's colour test finds
  const word = /^[a-z]+$/i.test(v.value) && !/^(?:none|inherit|initial|unset|revert)$/.test(v.value);
  return word || /^#|^(?:rgba?|hsla?|hwb|color|(?:ok)?(?:lab|lch)|light-dark|color-mix)\(/i.test(v.value);
}

/** An alpha modifier as Tailwind writes it: `/50` is 50%, `/[0.3]` as given; undefined when not one. */
export const alphaOf = (m: Value | null) =>
  m ? (m.kind === 'arbitrary' ? m.value : isMultiple(m.value) ? `${m.value}%` : undefined) : null;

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
      const alpha = alphaOf(m);
      let shadow: string | undefined;
      if (!v) shadow = theme.get('--shadow');
      else if (v.kind === 'arbitrary') {
        if (!isShadowColour(v)) shadow = v.value;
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
      values: ['', 'none', 'inner', 'inherit', 'initial', ...keys('--shadow'), 'black', 'chili-500', 'current'],
      atProperties: SHADOW_GROUP,
    },
  );

  // Like `shadow`, without the box-shadow stack: the layers go straight into text-shadow.
  r.functionalUtility(
    'text-shadow',
    (c, theme) => {
      const v = c.value;
      const m = c.modifier;
      const alpha = alphaOf(m);
      if (!v) return null;
      let shadow: string | undefined;
      if (v.kind === 'arbitrary') {
        if (!isShadowColour(v)) shadow = v.value;
      } else if (v.value === 'none' || v.value === 'inherit' || v.value === 'initial') {
        if (m) return null;
        return v.value === 'none' ? [['text-shadow', 'none']] : [['--bs-text-shadow-color', v.value]];
      } else shadow = theme.resolveValue(['--text-shadow'], v.value);
      if (shadow === undefined) {
        const out = color(c, theme);
        return out
          ? [['--bs-text-shadow-color', `color-mix(in oklab, ${out} var(--bs-text-shadow-alpha), transparent)`]]
          : null;
      }
      if (!shadow || (m && !alpha)) return null;
      return [
        ...(alpha ? [['--bs-text-shadow-alpha', alpha] as [string, string]] : []),
        ['text-shadow', colorable(shadow, alpha ?? undefined, '--bs-text-shadow-color')],
      ];
    },
    {
      modifier: true,
      values: ['none', 'inherit', 'initial', ...keys('--text-shadow'), 'black', 'chili-500', 'current'],
      // Tailwind registers both for every text-shadow class
      atProperties: () => ['--bs-text-shadow-color', '--bs-text-shadow-alpha'],
    },
  );

  // Like `shadow`, targeting `--bs-inset-shadow` and `--bs-inset-shadow-color`.
  r.functionalUtility(
    'inset-shadow',
    (c, theme) => {
      const v = c.value;
      const m = c.modifier;
      const alpha = alphaOf(m);
      if (!v) return null;
      let shadow: string | undefined;
      if (v.kind === 'arbitrary') {
        if (!isShadowColour(v)) shadow = v.value;
      } else if (v.value === 'none' || v.value === 'inherit' || v.value === 'initial') {
        if (m) return null;
        return v.value === 'none'
          ? [
              ['--bs-inset-shadow', 'inset 0 0 #0000'],
              ['box-shadow', BOX_SHADOW],
            ]
          : [['--bs-inset-shadow-color', v.value]];
      } else shadow = theme.resolveValue(['--inset-shadow'], v.value);
      if (shadow === undefined) {
        const out = color(c, theme);
        return out
          ? [['--bs-inset-shadow-color', `color-mix(in oklab, ${out} var(--bs-inset-shadow-alpha), transparent)`]]
          : null;
      }
      if (!shadow || (m && !alpha)) return null;
      return [
        ...(alpha ? [['--bs-inset-shadow-alpha', alpha] as [string, string]] : []),
        [
          '--bs-inset-shadow',
          shadow === '0 0 #0000' || shadow === 'none'
            ? shadow
            : `${v.kind === 'arbitrary' ? 'inset ' : ''}${colorable(shadow, alpha ?? undefined, '--bs-inset-shadow-color')}`,
        ],
        ['box-shadow', BOX_SHADOW],
      ];
    },
    {
      modifier: true,
      values: ['none', 'inherit', 'initial', ...keys('--inset-shadow'), 'black', 'chili-500', 'current'],
      atProperties: SHADOW_GROUP,
    },
  );
}
