import type { Candidate } from '../parse.js';
import type { Declaration, Registry } from '../registry.js';
import type { Theme } from '../theme/theme.js';
import { alphaOf, colorable, isShadowColour } from './effects.js';
import { color, isNumber, keys } from './values.js';

const FILTER_PROPS = [
  '--bs-blur',
  '--bs-brightness',
  '--bs-contrast',
  '--bs-grayscale',
  '--bs-hue-rotate',
  '--bs-invert',
  '--bs-opacity',
  '--bs-saturate',
  '--bs-sepia',
  '--bs-drop-shadow',
  '--bs-drop-shadow-color',
  '--bs-drop-shadow-alpha',
  '--bs-drop-shadow-size',
];

const BACKDROP_PROPS = [
  '--bs-backdrop-blur',
  '--bs-backdrop-brightness',
  '--bs-backdrop-contrast',
  '--bs-backdrop-grayscale',
  '--bs-backdrop-hue-rotate',
  '--bs-backdrop-invert',
  '--bs-backdrop-alpha',
  '--bs-backdrop-saturate',
  '--bs-backdrop-sepia',
];

const FILTER_STACK =
  'var(--bs-blur, ) var(--bs-brightness, ) var(--bs-contrast, ) var(--bs-grayscale, ) var(--bs-hue-rotate, ) var(--bs-invert, ) var(--bs-saturate, ) var(--bs-sepia, ) var(--bs-drop-shadow, )';

const BACKDROP_STACK =
  'var(--bs-backdrop-blur, ) var(--bs-backdrop-brightness, ) var(--bs-backdrop-contrast, ) var(--bs-backdrop-grayscale, ) var(--bs-backdrop-hue-rotate, ) var(--bs-backdrop-invert, ) var(--bs-backdrop-alpha, ) var(--bs-backdrop-saturate, ) var(--bs-backdrop-sepia, )';

const BLENDS = [
  'normal',
  'multiply',
  'screen',
  'overlay',
  'darken',
  'lighten',
  'color-dodge',
  'color-burn',
  'hard-light',
  'soft-light',
  'difference',
  'exclusion',
  'hue',
  'saturation',
  'color',
  'luminosity',
];

function pct(c: Candidate, theme: Theme, ns: string): string | null {
  const v = c.value;
  if (!v) return null;
  if (v.kind === 'arbitrary') return v.value;
  return theme.resolve([ns], v.value) ?? (isNumber(v.value) ? `${v.value}%` : null);
}

/** Filters, backdrop filters, drop-shadow and blend modes. */
export function filters(r: Registry): void {
  const registerFilterFamily = (prefix: '' | 'backdrop-', stack: Declaration[], atProperties: string[]) => {
    const varPrefix = `--bs-${prefix}`;
    const reg = (
      name: string,
      compile: (c: Candidate, theme: Theme) => string | null,
      opts: { values: string[]; negative?: boolean },
    ) => {
      r.functionalUtility(
        `${prefix}${name}`,
        (c, theme) => {
          const val = compile(c, theme);
          return val === null ? null : [[`${varPrefix}${name}`, val], ...stack];
        },
        { ...opts, atProperties },
      );
    };

    reg(
      'blur',
      (c, theme) => {
        if (!c.value) return 'blur(8px)';
        if (c.value.kind === 'arbitrary') return `blur(${c.value.value})`;
        if (c.value.value === 'none') return ' ';
        const v = theme.resolve([`--${prefix}blur`, '--blur'], c.value.value);
        return v ? `blur(${v})` : null;
      },
      { values: ['none', ...keys('--blur')] },
    );

    for (const [name, values] of [
      ['brightness', ['0', '50', '75', '90', '95', '100', '105', '110', '125', '150', '200']],
      ['contrast', ['0', '50', '75', '100', '125', '150', '200']],
      ['saturate', ['0', '50', '100', '150', '200']],
    ] as const) {
      reg(
        name,
        (c, theme) => {
          const v = pct(c, theme, `--${prefix}${name}`);
          return v ? `${name}(${v})` : null;
        },
        { values: [...values] },
      );
    }

    for (const name of ['grayscale', 'invert', 'sepia'] as const) {
      reg(
        name,
        (c, theme) => {
          if (!c.value) return `${name}(100%)`;
          const v = pct(c, theme, `--${prefix}${name}`);
          return v ? `${name}(${v})` : null;
        },
        { values: ['', '0', '25', '50', '75', '100'] },
      );
    }

    reg(
      'hue-rotate',
      (c, theme) => {
        const v = c.value;
        if (!v) return null;
        const raw =
          v.kind === 'arbitrary'
            ? v.value
            : (theme.resolve([`--${prefix}hue-rotate`, '--hue-rotate'], v.value) ??
              (isNumber(v.value) ? `${v.value}deg` : null));
        if (!raw) return null;
        return `hue-rotate(${c.negative ? `calc(${raw} * -1)` : raw})`;
      },
      { negative: true, values: ['0', '15', '30', '60', '90', '180'] },
    );
  };

  registerFilterFamily('', [['filter', FILTER_STACK]], FILTER_PROPS);
  registerFilterFamily(
    'backdrop-',
    [
      ['-webkit-backdrop-filter', BACKDROP_STACK],
      ['backdrop-filter', BACKDROP_STACK],
    ],
    BACKDROP_PROPS,
  );

  // backdrop-opacity (only exists under backdrop-*)
  r.functionalUtility(
    'backdrop-opacity',
    (c, theme) => {
      const v = pct(c, theme, '--backdrop-opacity');
      return v
        ? [
            ['--bs-backdrop-alpha', `opacity(${v})`],
            ['-webkit-backdrop-filter', BACKDROP_STACK],
            ['backdrop-filter', BACKDROP_STACK],
          ]
        : null;
    },
    { atProperties: BACKDROP_PROPS, values: ['0', '25', '50', '75', '100'] },
  );

  // drop-shadow
  r.functionalUtility(
    'drop-shadow',
    (c, theme) => {
      const v = c.value;
      const m = c.modifier;
      const alpha = alphaOf(m);
      let shadow: string | undefined;
      if (!v) shadow = '0 1px 2px rgb(0 0 0 / 0.1), 0 1px 1px rgb(0 0 0 / 0.06)';
      else if (v.kind === 'arbitrary') {
        if (!isShadowColour(v)) shadow = v.value;
      } else if (v.value === 'none') {
        if (m) return null;
        return [
          ['--bs-drop-shadow', ' '],
          ['filter', FILTER_STACK],
        ];
      } else if (v.value === 'inherit' && !m) {
        return [
          ['--bs-drop-shadow-color', 'inherit'],
          ['--bs-drop-shadow', 'var(--bs-drop-shadow-size)'],
        ];
      } else shadow = theme.resolveValue(['--drop-shadow'], v.value);
      if (shadow === undefined) {
        const out = color(c, theme);
        return out
          ? [
              ['--bs-drop-shadow-color', `color-mix(in oklab, ${out} var(--bs-drop-shadow-alpha), transparent)`],
              ['--bs-drop-shadow', 'var(--bs-drop-shadow-size)'],
            ]
          : null;
      }
      if (!shadow || (m && !alpha)) return null;
      const wrapped = shadow
        .split(',')
        .map((layer) => `drop-shadow(${colorable(layer.trim(), alpha ?? undefined, '--bs-drop-shadow-color')})`)
        .join(' ');
      return [
        ...(alpha ? [['--bs-drop-shadow-alpha', alpha] as Declaration] : []),
        ['--bs-drop-shadow-size', wrapped],
        [
          '--bs-drop-shadow',
          !v && !alpha
            ? 'drop-shadow(0 1px 2px rgb(0 0 0 / 0.1)) drop-shadow( 0 1px 1px rgb(0 0 0 / 0.06))'
            : !v || v.kind === 'arbitrary' || alpha
              ? 'var(--bs-drop-shadow-size)'
              : `drop-shadow(var(--drop-shadow-${v.value}))`,
        ],
        ['filter', FILTER_STACK],
      ];
    },
    {
      modifier: true,
      values: ['none', 'inherit', ...keys('--drop-shadow'), 'black', 'red-500', 'current'],
      atProperties: () => FILTER_PROPS,
    },
  );

  // filter & backdrop-filter (filter-none handled in functionalUtility so list() matches Tailwind's getClassList())
  r.functionalUtility(
    'filter',
    (c) => {
      if (!c.value) return [['filter', FILTER_STACK]];
      if (c.value.kind === 'arbitrary') return [['filter', c.value.value]];
      return c.value.value === 'none' ? [['filter', 'none']] : null;
    },
    { atProperties: (d) => (d[0]?.[1] === 'none' || !d[0]?.[1]?.includes('--bs-') ? [] : FILTER_PROPS), values: [] },
  );

  r.staticUtility('backdrop-filter-none', [
    ['-webkit-backdrop-filter', 'none'],
    ['backdrop-filter', 'none'],
  ]);
  r.functionalUtility(
    'backdrop-filter',
    (c) => {
      if (!c.value)
        return [
          ['-webkit-backdrop-filter', BACKDROP_STACK],
          ['backdrop-filter', BACKDROP_STACK],
        ];
      return c.value.kind === 'arbitrary'
        ? [
            ['-webkit-backdrop-filter', c.value.value],
            ['backdrop-filter', c.value.value],
          ]
        : null;
    },
    { atProperties: (d) => (d[0]?.[1]?.includes('--bs-') ? BACKDROP_PROPS : []), values: [] },
  );

  // mix-blend & bg-blend
  for (const b of BLENDS) {
    r.staticUtility(`mix-blend-${b}`, [['mix-blend-mode', b]]);
    r.staticUtility(`bg-blend-${b}`, [['background-blend-mode', b]]);
  }
  r.staticUtility('mix-blend-plus-darker', [['mix-blend-mode', 'plus-darker']]);
  r.staticUtility('mix-blend-plus-lighter', [['mix-blend-mode', 'plus-lighter']]);
}
