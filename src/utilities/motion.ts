import type { Block } from '../emit.js';
import type { Candidate } from '../parse.js';
import type { Declaration, Registry } from '../registry.js';
import type { Theme } from '../theme/theme.js';
import { isNumber, keys, length, own, SAMPLE } from './values.js';

const TRANSLATE_PROPS = ['--bs-translate-x', '--bs-translate-y', '--bs-translate-z'];
const SCALE_PROPS = ['--bs-scale-x', '--bs-scale-y', '--bs-scale-z'];
const TRANSFORM_PROPS = ['--bs-rotate-x', '--bs-rotate-y', '--bs-rotate-z', '--bs-skew-x', '--bs-skew-y'];
const TRANSFORM_STACK =
  'var(--bs-rotate-x, ) var(--bs-rotate-y, ) var(--bs-rotate-z, ) var(--bs-skew-x, ) var(--bs-skew-y, )';

const ANGLES = ['0', '1', '2', '3', '6', '12', '45', '90', '180'];
const SKEWS = ['0', '1', '2', '3', '6', '12'];
const SCALES = ['0', '50', '75', '90', '95', '100', '105', '110', '125', '150', '200'];
const TIMES = ['75', '100', '150', '200', '300', '500', '700', '1000'];

const ORIGINS: Record<string, string> = {
  center: 'center',
  top: 'top',
  'top-right': '100% 0',
  right: '100%',
  'bottom-right': '100% 100%',
  bottom: 'bottom',
  'bottom-left': '0 100%',
  left: '0',
  'top-left': '0 0',
};

const TRANSITION_TIMING: Declaration[] = [
  ['transition-timing-function', 'var(--bs-ease, var(--default-transition-timing-function))'],
  ['transition-duration', 'var(--bs-duration, var(--default-transition-duration))'],
];

const TRANSITIONS: Record<string, string> = {
  DEFAULT:
    'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --bs-gradient-from, --bs-gradient-via, --bs-gradient-to, opacity, box-shadow, transform, translate, scale, rotate, filter, -webkit-backdrop-filter, backdrop-filter, display, content-visibility, overlay, pointer-events',
  all: 'all',
  colors:
    'color, background-color, border-color, outline-color, text-decoration-color, fill, stroke, --bs-gradient-from, --bs-gradient-via, --bs-gradient-to',
  opacity: 'opacity',
  shadow: 'box-shadow',
  transform: 'transform, translate, scale, rotate',
};

/** Built-in @keyframes emitted once per used animation at the top level after the layers. */
export const KEYFRAMES: Record<string, Block> = {
  spin: {
    head: '@keyframes spin',
    children: [{ head: 'to', declarations: [['transform', 'rotate(360deg)']] }],
  },
  ping: {
    head: '@keyframes ping',
    children: [
      {
        head: '75%, 100%',
        declarations: [
          ['transform', 'scale(2)'],
          ['opacity', '0'],
        ],
      },
    ],
  },
  pulse: {
    head: '@keyframes pulse',
    children: [{ head: '50%', declarations: [['opacity', '0.5']] }],
  },
  bounce: {
    head: '@keyframes bounce',
    children: [
      {
        head: '0%, 100%',
        declarations: [
          ['transform', 'translateY(-25%)'],
          ['animation-timing-function', 'cubic-bezier(0.8, 0, 1, 1)'],
        ],
      },
      {
        head: '50%',
        declarations: [
          ['transform', 'none'],
          ['animation-timing-function', 'cubic-bezier(0, 0, 0.2, 1)'],
        ],
      },
    ],
  },
};

function numeric(c: Candidate, theme: Theme, ns: string, unit: string): string | null {
  const v = c.value;
  if (!v) return null;
  let out: string | null = null;
  if (v.kind === 'arbitrary') out = v.value;
  else out = theme.resolve([ns], v.value) ?? (isNumber(v.value) ? `${v.value}${unit}` : null);
  return out === null ? null : c.negative ? `calc(${out} * -1)` : out;
}

/** Transforms, transitions, animations and will-change. */
export function motion(r: Registry): void {
  // Translate
  r.staticUtility('translate-none', [['translate', 'none']]);
  r.functionalUtility(
    'translate-3d',
    (c) => (c.value ? null : [['translate', 'var(--bs-translate-x) var(--bs-translate-y) var(--bs-translate-z)']]),
    { atProperties: TRANSLATE_PROPS, values: [''] },
  );
  for (const [root, axes, fraction, keywords] of [
    ['translate', ['x', 'y'], true, { full: '100%', px: '1px' }],
    ['translate-x', ['x'], true, { full: '100%', px: '1px' }],
    ['translate-y', ['y'], true, { full: '100%', px: '1px' }],
    ['translate-z', ['z'], false, { px: '1px' }],
  ] as const) {
    const out =
      root === 'translate-z'
        ? 'var(--bs-translate-x) var(--bs-translate-y) var(--bs-translate-z)'
        : 'var(--bs-translate-x) var(--bs-translate-y)';
    r.functionalUtility(
      root,
      (c, theme) => {
        const v = length(c, theme, { spacing: true, fraction, keywords });
        return v === null ? null : [...axes.map((a): Declaration => [`--bs-translate-${a}`, v]), ['translate', out]];
      },
      { negative: true, atProperties: TRANSLATE_PROPS, values: [...SAMPLE, ...(fraction ? ['1/2', 'full'] : [])] },
    );
  }

  // Rotate
  r.staticUtility('rotate-none', [['rotate', 'none']]);
  r.functionalUtility(
    'rotate',
    (c, theme) => {
      const v = numeric(c, theme, '--rotate', 'deg');
      return v === null ? null : [['rotate', v]];
    },
    { negative: true, values: ANGLES },
  );
  for (const axis of ['x', 'y', 'z'] as const) {
    const fn = `rotate${axis.toUpperCase()}`;
    r.functionalUtility(
      `rotate-${axis}`,
      (c, theme) => {
        const v = numeric(c, theme, '--rotate', 'deg');
        return v === null
          ? null
          : [
              [`--bs-rotate-${axis}`, `${fn}(${v})`],
              ['transform', TRANSFORM_STACK],
            ];
      },
      { negative: true, atProperties: TRANSFORM_PROPS, values: ANGLES },
    );
  }

  // Scale
  r.staticUtility('scale-none', [['scale', 'none']]);
  r.functionalUtility(
    'scale-3d',
    (c) => (c.value ? null : [['scale', 'var(--bs-scale-x) var(--bs-scale-y) var(--bs-scale-z)']]),
    { atProperties: SCALE_PROPS, values: [''] },
  );
  r.functionalUtility(
    'scale',
    (c, theme) => {
      const v = c.value;
      if (!v) return null;
      if (v.kind === 'arbitrary') return [['scale', c.negative ? `calc(${v.value} * -1)` : v.value]];
      const val = numeric(c, theme, '--scale', '%');
      if (val === null) return null;
      return [
        ['--bs-scale-x', val],
        ['--bs-scale-y', val],
        ['--bs-scale-z', val],
        ['scale', 'var(--bs-scale-x) var(--bs-scale-y)'],
      ];
    },
    { negative: true, atProperties: (d) => (d.length > 1 ? SCALE_PROPS : []), values: SCALES },
  );
  for (const axis of ['x', 'y', 'z'] as const) {
    const out =
      axis === 'z' ? 'var(--bs-scale-x) var(--bs-scale-y) var(--bs-scale-z)' : 'var(--bs-scale-x) var(--bs-scale-y)';
    r.functionalUtility(
      `scale-${axis}`,
      (c, theme) => {
        const val = numeric(c, theme, '--scale', '%');
        return val === null
          ? null
          : [
              [`--bs-scale-${axis}`, val],
              ['scale', out],
            ];
      },
      { negative: true, atProperties: SCALE_PROPS, values: SCALES },
    );
  }

  // Skew
  for (const [root, axes] of [
    ['skew', ['x', 'y']],
    ['skew-x', ['x']],
    ['skew-y', ['y']],
  ] as const) {
    r.functionalUtility(
      root,
      (c, theme) => {
        const v = numeric(c, theme, '--skew', 'deg');
        return v === null
          ? null
          : [
              ...axes.map((a): Declaration => [`--bs-skew-${a}`, `skew${a.toUpperCase()}(${v})`]),
              ['transform', TRANSFORM_STACK],
            ];
      },
      { negative: true, atProperties: TRANSFORM_PROPS, values: SKEWS },
    );
  }

  // Transform & origins & perspective & backface
  r.staticUtility('transform-cpu', [['transform', TRANSFORM_STACK]]);
  r.staticUtility('transform-gpu', [['transform', `translateZ(0) ${TRANSFORM_STACK}`]]);
  r.staticUtility('transform-none', [['transform', 'none']]);
  r.staticUtility('transform-3d', [['transform-style', 'preserve-3d']]);
  r.staticUtility('transform-flat', [['transform-style', 'flat']]);
  for (const box of ['content', 'border', 'fill', 'stroke', 'view'] as const)
    r.staticUtility(`transform-${box}`, [['transform-box', `${box}-box`]]);
  r.functionalUtility(
    'transform',
    (c) => {
      if (!c.value) return [['transform', TRANSFORM_STACK]];
      return c.value.kind === 'arbitrary' ? [['transform', c.value.value]] : null;
    },
    { atProperties: () => TRANSFORM_PROPS, values: [] },
  );

  for (const [root, prop] of [
    ['origin', 'transform-origin'],
    ['perspective-origin', 'perspective-origin'],
  ] as const) {
    for (const [k, val] of Object.entries(ORIGINS)) r.staticUtility(`${root}-${k}`, [[prop, val]]);
    r.functionalUtility(root, (c) => (c.value?.kind === 'arbitrary' ? [[prop, c.value.value]] : null));
  }

  r.staticUtility('perspective-none', [['perspective', 'none']]);
  r.functionalUtility(
    'perspective',
    (c, theme) => {
      if (!c.value) return null;
      const v = c.value.kind === 'arbitrary' ? c.value.value : theme.resolve(['--perspective'], c.value.value);
      return v ? [['perspective', v]] : null;
    },
    { values: keys('--perspective') },
  );
  r.staticUtility('backface-visible', [['backface-visibility', 'visible']]);
  r.staticUtility('backface-hidden', [['backface-visibility', 'hidden']]);

  // Transitions, duration, delay, ease
  r.staticUtility('transition-none', [['transition-property', 'none']]);
  r.staticUtility('transition-discrete', [['transition-behavior', 'allow-discrete']]);
  r.staticUtility('transition-normal', [['transition-behavior', 'normal']]);
  r.functionalUtility(
    'transition',
    (c, theme) => {
      const v = c.value;
      if (!v) return [['transition-property', TRANSITIONS.DEFAULT as string], ...TRANSITION_TIMING];
      if (v.kind === 'arbitrary') return [['transition-property', v.value], ...TRANSITION_TIMING];
      const prop = own(TRANSITIONS, v.value) ?? theme.resolve(['--transition-property'], v.value);
      return prop ? [['transition-property', prop], ...TRANSITION_TIMING] : null;
    },
    { values: Object.keys(TRANSITIONS).filter((k) => k !== 'DEFAULT') },
  );

  r.functionalUtility('duration-initial', (c) => (c.value ? null : [['--bs-duration', 'initial']]), {
    atProperties: ['--bs-duration'],
    values: [''],
  });
  r.functionalUtility(
    'duration',
    (c, theme) => {
      const v = numeric(c, theme, '--transition-duration', 'ms');
      return v === null
        ? null
        : [
            ['--bs-duration', v],
            ['transition-duration', v],
          ];
    },
    { atProperties: ['--bs-duration'], values: TIMES },
  );

  r.functionalUtility(
    'delay',
    (c, theme) => {
      const v = numeric(c, theme, '--transition-delay', 'ms');
      return v === null ? null : [['transition-delay', v]];
    },
    { values: TIMES },
  );

  r.functionalUtility('ease-initial', (c) => (c.value ? null : [['--bs-ease', 'initial']]), {
    atProperties: ['--bs-ease'],
    values: [''],
  });
  r.functionalUtility(
    'ease-linear',
    (c) =>
      c.value
        ? null
        : [
            ['--bs-ease', 'linear'],
            ['transition-timing-function', 'linear'],
          ],
    { atProperties: ['--bs-ease'], values: [''] },
  );
  r.functionalUtility(
    'ease',
    (c, theme) => {
      if (!c.value) return null;
      const v = c.value.kind === 'arbitrary' ? c.value.value : theme.resolve(['--ease'], c.value.value);
      return v
        ? [
            ['--bs-ease', v],
            ['transition-timing-function', v],
          ]
        : null;
    },
    { atProperties: ['--bs-ease'], values: keys('--ease') },
  );

  // Animations & will-change
  r.staticUtility('animate-none', [['animation', 'none']]);
  r.functionalUtility(
    'animate',
    (c, theme) => {
      if (!c.value) return null;
      const v = c.value.kind === 'arbitrary' ? c.value.value : theme.resolve(['--animate'], c.value.value);
      return v ? [['animation', v]] : null;
    },
    { values: keys('--animate') },
  );

  for (const [k, val] of [
    ['auto', 'auto'],
    ['scroll', 'scroll-position'],
    ['contents', 'contents'],
    ['transform', 'transform'],
  ] as const)
    r.staticUtility(`will-change-${k}`, [['will-change', val]]);
  r.functionalUtility('will-change', (c) => (c.value?.kind === 'arbitrary' ? [['will-change', c.value.value]] : null));
}
