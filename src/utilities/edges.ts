import type { Candidate } from '../parse.js';
import { type Declaration, type Registry, SORT } from '../registry.js';
import type { Theme } from '../theme/theme.js';
import { STYLE } from './borders.js';
import { SPECIAL } from './color.js';
import { BOX_SHADOW, SHADOW_GROUP } from './effects.js';
import { color, isColor, isInteger, keys, length, SAMPLE } from './values.js';

const STYLES = ['solid', 'dashed', 'dotted', 'double', 'none'];
const OUTLINE_STYLE = '--bs-outline-style';
const sample = [...keys('--color').filter((k) => /^(?:black|white|\w+-500)$/.test(k)), ...SPECIAL];

/**
 * A width: the bare root's 1px, a theme key or an integer (in px), or an arbitrary value of a `types` data type
 * (any, when null), told by its look when it has none. Undefined when it is not a width.
 */
function width(c: Candidate, theme: Theme, ns: string[], types: string[] | null): string | undefined {
  const v = c.value;
  if (!v) return '1px';
  if (v.kind === 'arbitrary')
    return types === null || (v.dataType ? types.includes(v.dataType) : !isColor(v)) ? v.value : undefined;
  return theme.resolve(ns, v.value) ?? (isInteger(v.value) ? `${v.value}px` : undefined);
}

/** Tailwind's width-or-colour utilities: a named colour, else a width (which takes no modifier), else a colour. */
function widthOrColour(
  c: Candidate,
  theme: Theme,
  prop: string,
  ns: string[],
  types: string[],
  decls: (w: string) => Declaration[],
): Declaration[] | null {
  const w = c.value?.kind === 'named' && color(c, theme) ? undefined : width(c, theme, ns, types);
  if (w !== undefined) return c.modifier ? null : decls(w);
  const out = color(c, theme);
  return out ? [[prop, out]] : null;
}

const ring = (w: string) =>
  `var(--bs-ring-inset, ) 0 0 0 calc(${w} + var(--bs-ring-offset-width)) var(--bs-ring-color, currentcolor)`;
const insetRing = (w: string) => `inset 0 0 0 ${w} var(--bs-inset-ring-color, currentcolor)`;
const OFFSET = 'var(--bs-ring-inset, ) 0 0 0 var(--bs-ring-offset-width) var(--bs-ring-offset-color)';

/** The zero spacing Tailwind writes as a bare `0` in `space-*`: a zero number or length, not a percentage. */
const ZERO = /^[-+]?(?:0+\.?0*|\.0+)(?:[a-z]+)?$/i;

export function edges(r: Registry): void {
  // outline: width or colour; its styles; outline-hidden adds Tailwind's forced-colors fallback.
  r.functionalUtility(
    'outline',
    (c, theme) =>
      widthOrColour(c, theme, 'outline-color', ['--outline-width'], ['length', 'number', 'percentage'], (w) => [
        ['outline-style', `var(${OUTLINE_STYLE})`],
        ['outline-width', w],
      ]),
    { modifier: true, atProperties: [OUTLINE_STYLE], values: ['', '0', '2', ...sample] },
  );
  for (const s of STYLES)
    r.staticUtility(`outline-${s}`, [
      [OUTLINE_STYLE, s],
      ['outline-style', s],
    ]);
  r.staticUtility('outline-hidden', [
    [OUTLINE_STYLE, 'none'],
    ['outline-style', 'none'],
    ['@media (forced-colors: active)', ''],
    ['outline', '2px solid transparent'],
    ['outline-offset', '2px'],
  ]);
  r.functionalUtility(
    'outline-offset',
    (c, theme) => {
      const v = c.value;
      if (!v) return null;
      const w =
        v.kind === 'arbitrary'
          ? v.value
          : (theme.resolve(['--outline-offset'], v.value) ?? (isInteger(v.value) ? `${v.value}px` : null));
      return w === null ? null : [['outline-offset', c.negative ? `calc(${w} * -1)` : w]];
    },
    { negative: true, values: ['0', '2', '4'] },
  );

  // ring and inset-ring: a width (a box-shadow layer) or a colour; ring-inset; ring-offset width or colour.
  const rings: Record<string, [color: string, shadow: string, layer: (w: string) => string]> = {
    ring: ['--bs-ring-color', '--bs-ring-shadow', ring],
    'inset-ring': ['--bs-inset-ring-color', '--bs-inset-ring-shadow', insetRing],
  };
  for (const [root, [colour, shadow, layer]] of Object.entries(rings))
    r.functionalUtility(
      root,
      (c, theme): Declaration[] | null => {
        const v = c.value;
        if (root === 'ring' && v?.kind === 'named' && v.value === 'inset')
          return c.modifier ? null : [['--bs-ring-inset', 'inset']];
        return widthOrColour(c, theme, colour, ['--ring-width'], ['length'], (w) => [
          [shadow, layer(w)],
          ['box-shadow', BOX_SHADOW],
        ]);
      },
      {
        modifier: true,
        // a width or ring-inset, not a colour
        atProperties: (d) => (d.some(([p]) => p === 'box-shadow' || p === '--bs-ring-inset') ? SHADOW_GROUP : []),
        values: ['', '0', '2', ...(root === 'ring' ? ['inset'] : []), ...sample],
      },
    );
  r.functionalUtility(
    'ring-offset',
    (c, theme) =>
      c.value
        ? widthOrColour(c, theme, '--bs-ring-offset-color', ['--ring-offset-width'], ['length'], (w) => [
            ['--bs-ring-offset-width', w],
            ['--bs-ring-offset-shadow', OFFSET],
          ])
        : null,
    { modifier: true, values: ['0', '2', ...sample] },
  );

  // space and divide style the children but the last; `reverse` flips which side gets the space or border.
  for (const axis of ['x', 'y'] as const) {
    const [start, end] = axis === 'x' ? ['inline-start', 'inline-end'] : ['block-start', 'block-end'];
    const reverse = `--bs-space-${axis}-reverse`;
    // Tailwind sorts space-x by row-gap and space-y by column-gap.
    const sort: Declaration = [SORT, axis === 'x' ? 'row-gap' : 'column-gap'];
    r.functionalUtility(
      `space-${axis}`,
      (c, theme) => {
        if (c.value?.kind === 'named' && c.value.value === 'reverse') return c.negative ? null : [sort, [reverse, '1']];
        const v = length(c, theme, { keywords: { px: '1px' } });
        if (v === null) return null;
        const zero = ZERO.test(v);
        return [
          sort,
          [reverse, '0'],
          [`margin-${start}`, zero ? '0' : `calc(${v} * var(${reverse}))`],
          [`margin-${end}`, zero ? '0' : `calc(${v} * calc(1 - var(${reverse})))`],
        ];
      },
      { negative: true, children: true, atProperties: [reverse], values: [...SAMPLE, 'reverse'] },
    );

    const flip = `--bs-divide-${axis}-reverse`;
    const [first, last] = axis === 'x' ? ['border-inline-start', 'border-inline-end'] : ['border-top', 'border-bottom'];
    const styles: Declaration[] =
      axis === 'x'
        ? [['border-inline-style', `var(${STYLE})`]]
        : [
            ['border-bottom-style', `var(${STYLE})`],
            ['border-top-style', `var(${STYLE})`],
          ];
    r.functionalUtility(
      `divide-${axis}`,
      (c, theme) => {
        if (c.value?.kind === 'named' && c.value.value === 'reverse') return [[flip, '1']];
        const w = width(c, theme, ['--divide-width', '--border-width'], null);
        if (w === undefined) return null;
        return [
          [SORT, `divide-${axis}-width`],
          [flip, '0'],
          ...styles,
          [`${first}-width`, `calc(${w} * var(${flip}))`],
          [`${last}-width`, `calc(${w} * calc(1 - var(${flip})))`],
        ];
      },
      {
        children: true,
        // reverse registers only its own
        atProperties: (d) => (d.length > 1 ? [flip, STYLE] : [flip]),
        values: ['', '0', '2', 'reverse'],
      },
    );
  }
  r.functionalUtility(
    'divide',
    (c, theme) => {
      const v = c.value;
      if (v?.kind === 'named' && STYLES.includes(v.value))
        return c.modifier
          ? null
          : [
              [SORT, 'divide-style'],
              [STYLE, v.value],
              ['border-style', v.value],
            ];
      const out = color(c, theme);
      return out
        ? [
            [SORT, 'divide-color'],
            ['border-color', out],
          ]
        : null;
    },
    { modifier: true, children: true, values: [...STYLES, ...sample] },
  );
}
