import type { Candidate } from '../parse.js';
import type { Declaration, Registry } from '../registry.js';
import type { Theme } from '../theme/theme.js';
import { color, isMultiple, isNumber, multiple } from './values.js';

const MASK_BASE = ['--bs-mask-linear', '--bs-mask-radial', '--bs-mask-conic'];
const MASK_IMAGE_DECL: Declaration[] = [
  ['mask-image', 'var(--bs-mask-linear), var(--bs-mask-radial), var(--bs-mask-conic)'],
  ['mask-composite', 'intersect'],
];
const EDGE_PROPS = ['--bs-mask-left', '--bs-mask-right', '--bs-mask-bottom', '--bs-mask-top'];
const EDGE_STACK = 'var(--bs-mask-left), var(--bs-mask-right), var(--bs-mask-bottom), var(--bs-mask-top)';

const ANGLES = ['0', '1', '2', '3', '6', '12', '45', '90', '180'];
const POSITIONS: Record<string, string> = {
  center: 'center',
  top: 'top',
  'top-right': 'right top',
  right: 'right',
  'bottom-right': 'right bottom',
  bottom: 'bottom',
  'bottom-left': 'left bottom',
  left: 'left',
  'top-left': 'left top',
};
const RADIAL_SIZES = ['closest-corner', 'closest-side', 'farthest-corner', 'farthest-side'];

function stopValue(c: Candidate, theme: Theme, kind: 'from' | 'to', varPrefix: string): Declaration[] | null {
  const v = c.value;
  if (!v) return null;
  if (v.kind === 'arbitrary') {
    const isPos =
      v.dataType === 'length' || v.dataType === 'percentage' || /^[-+.\d]|^(?:calc|min|max|clamp)\(/.test(v.value);
    return isPos ? [[`${varPrefix}-${kind}-position`, v.value]] : [[`${varPrefix}-${kind}-color`, v.value]];
  }
  if (v.value.endsWith('%') && isNumber(v.value.slice(0, -1))) {
    return [[`${varPrefix}-${kind}-position`, c.negative ? `calc(${v.value} * -1)` : v.value]];
  }
  if (isMultiple(v.value)) {
    return [[`${varPrefix}-${kind}-position`, multiple(v.value, c.negative)]];
  }
  const col = color(c, theme);
  return col ? [[`${varPrefix}-${kind}-color`, col]] : null;
}

/** All mask-* utilities: static, edges (t/r/b/l/x/y), linear, radial, and conic. */
export function masks(r: Registry): void {
  r.staticUtility('mask-none', [['mask-image', 'none']]);
  for (const k of ['add', 'subtract', 'intersect', 'exclude']) r.staticUtility(`mask-${k}`, [['mask-composite', k]]);
  r.staticUtility('mask-alpha', [['mask-mode', 'alpha']]);
  r.staticUtility('mask-luminance', [['mask-mode', 'luminance']]);
  r.staticUtility('mask-match', [['mask-mode', 'match-source']]);
  r.staticUtility('mask-type-alpha', [['mask-type', 'alpha']]);
  r.staticUtility('mask-type-luminance', [['mask-type', 'luminance']]);
  for (const k of ['auto', 'cover', 'contain']) r.staticUtility(`mask-${k}`, [['mask-size', k]]);
  for (const [k, val] of [
    ['repeat', 'repeat'],
    ['no-repeat', 'no-repeat'],
    ['repeat-x', 'repeat-x'],
    ['repeat-y', 'repeat-y'],
    ['repeat-round', 'round'],
    ['repeat-space', 'space'],
  ] as const)
    r.staticUtility(`mask-${k}`, [['mask-repeat', val]]);
  for (const [k, val] of Object.entries(POSITIONS)) r.staticUtility(`mask-${k}`, [['mask-position', val]]);
  for (const b of ['border', 'padding', 'content', 'fill', 'stroke', 'view']) {
    r.staticUtility(`mask-origin-${b}`, [['mask-origin', `${b}-box`]]);
    r.staticUtility(`mask-clip-${b}`, [['mask-clip', `${b}-box`]]);
  }
  r.staticUtility('mask-no-clip', [['mask-clip', 'no-clip']]);
  r.staticUtility('mask-circle', [['--bs-mask-radial-shape', 'circle']]);
  r.staticUtility('mask-ellipse', [['--bs-mask-radial-shape', 'ellipse']]);

  // Edge masks: mask-{t,r,b,l,x,y}-{from,to}-*
  const edgeDir: Record<string, { sides: ('top' | 'right' | 'bottom' | 'left')[]; dir: Record<string, string> }> = {
    t: { sides: ['top'], dir: { top: 'to top' } },
    r: { sides: ['right'], dir: { right: 'to right' } },
    b: { sides: ['bottom'], dir: { bottom: 'to bottom' } },
    l: { sides: ['left'], dir: { left: 'to left' } },
    x: { sides: ['right', 'left'], dir: { left: 'to left', right: 'to right' } },
    y: { sides: ['top', 'bottom'], dir: { top: 'to top', bottom: 'to bottom' } },
  };
  for (const [edge, { sides, dir }] of Object.entries(edgeDir)) {
    const atProps = [
      ...MASK_BASE,
      ...EDGE_PROPS,
      ...sides.flatMap((s) => [
        `--bs-mask-${s}-from-position`,
        `--bs-mask-${s}-to-position`,
        `--bs-mask-${s}-from-color`,
        `--bs-mask-${s}-to-color`,
      ]),
    ];
    for (const kind of ['from', 'to'] as const) {
      r.functionalUtility(
        `mask-${edge}-${kind}`,
        (c, theme) => {
          const decls: Declaration[] = [...MASK_IMAGE_DECL, ['--bs-mask-linear', EDGE_STACK]];
          for (const s of sides) {
            decls.push([
              `--bs-mask-${s}`,
              `linear-gradient(${dir[s]}, var(--bs-mask-${s}-from-color) var(--bs-mask-${s}-from-position), var(--bs-mask-${s}-to-color) var(--bs-mask-${s}-to-position))`,
            ]);
            const stop = stopValue(c, theme, kind, `--bs-mask-${s}`);
            if (!stop) return null;
            decls.push(...stop);
          }
          return decls;
        },
        { modifier: true, atProperties: () => atProps, values: ['0%', '50%', '100%'] },
      );
    }
  }

  // mask-linear-*
  const linearAtProps = [
    ...MASK_BASE,
    '--bs-mask-linear-position',
    '--bs-mask-linear-from-position',
    '--bs-mask-linear-to-position',
    '--bs-mask-linear-from-color',
    '--bs-mask-linear-to-color',
  ];
  r.functionalUtility(
    'mask-linear',
    (c, theme) => {
      const v = c.value;
      if (!v) return null;
      let pos: string | null = null;
      if (v.kind === 'arbitrary') pos = v.value;
      else if (isNumber(v.value))
        pos =
          !c.negative && (v.value === '0' || v.value === '1')
            ? `${v.value}deg`
            : `calc(1deg * ${c.negative ? `-${v.value}` : v.value})`;
      else pos = theme.resolve(['--mask-linear-position'], v.value) ?? null;
      if (!pos) return null;
      return [
        ...MASK_IMAGE_DECL,
        ['--bs-mask-linear', 'linear-gradient(var(--bs-mask-linear-stops, var(--bs-mask-linear-position)))'],
        ['--bs-mask-linear-position', pos],
      ];
    },
    { negative: true, atProperties: () => linearAtProps, values: ANGLES },
  );
  for (const kind of ['from', 'to'] as const) {
    r.functionalUtility(
      `mask-linear-${kind}`,
      (c, theme) => {
        const stop = stopValue(c, theme, kind, '--bs-mask-linear');
        return stop
          ? [
              ...MASK_IMAGE_DECL,
              [
                '--bs-mask-linear-stops',
                'var(--bs-mask-linear-position), var(--bs-mask-linear-from-color) var(--bs-mask-linear-from-position), var(--bs-mask-linear-to-color) var(--bs-mask-linear-to-position)',
              ],
              ['--bs-mask-linear', 'linear-gradient(var(--bs-mask-linear-stops))'],
              ...stop,
            ]
          : null;
      },
      { negative: true, modifier: true, atProperties: () => linearAtProps, values: ['0%', '50%', '100%'] },
    );
  }

  // mask-radial-*
  const radialAtProps = [
    ...MASK_BASE,
    '--bs-mask-radial-from-position',
    '--bs-mask-radial-to-position',
    '--bs-mask-radial-from-color',
    '--bs-mask-radial-to-color',
    '--bs-mask-radial-shape',
    '--bs-mask-radial-size',
    '--bs-mask-radial-position',
  ];
  for (const [k, val] of Object.entries({
    center: 'center',
    top: 'top',
    'top-right': 'top right',
    right: 'right',
    'bottom-right': 'bottom right',
    bottom: 'bottom',
    'bottom-left': 'bottom left',
    left: 'left',
    'top-left': 'top left',
  }))
    r.staticUtility(`mask-radial-at-${k}`, [['--bs-mask-radial-position', val]]);
  for (const s of RADIAL_SIZES) r.staticUtility(`mask-radial-${s}`, [['--bs-mask-radial-size', s]]);
  r.functionalUtility(
    'mask-radial',
    (c) =>
      c.value?.kind === 'arbitrary'
        ? [
            ...MASK_IMAGE_DECL,
            ['--bs-mask-radial', 'radial-gradient(var(--bs-mask-radial-stops, var(--bs-mask-radial-size)))'],
            ['--bs-mask-radial-size', c.value.value],
          ]
        : null,
    { atProperties: () => radialAtProps, values: [] },
  );
  for (const kind of ['from', 'to'] as const) {
    r.functionalUtility(
      `mask-radial-${kind}`,
      (c, theme) => {
        const stop = stopValue(c, theme, kind, '--bs-mask-radial');
        return stop
          ? [
              ...MASK_IMAGE_DECL,
              [
                '--bs-mask-radial-stops',
                'var(--bs-mask-radial-shape) var(--bs-mask-radial-size) at var(--bs-mask-radial-position), var(--bs-mask-radial-from-color) var(--bs-mask-radial-from-position), var(--bs-mask-radial-to-color) var(--bs-mask-radial-to-position)',
              ],
              ['--bs-mask-radial', 'radial-gradient(var(--bs-mask-radial-stops))'],
              ...stop,
            ]
          : null;
      },
      { negative: true, modifier: true, atProperties: () => radialAtProps, values: ['0%', '50%', '100%'] },
    );
  }

  // mask-conic-*
  const conicAtProps = [
    ...MASK_BASE,
    '--bs-mask-conic-position',
    '--bs-mask-conic-from-position',
    '--bs-mask-conic-to-position',
    '--bs-mask-conic-from-color',
    '--bs-mask-conic-to-color',
  ];
  r.functionalUtility(
    'mask-conic',
    (c, theme) => {
      const v = c.value;
      if (!v) return null;
      let pos: string | null = null;
      if (v.kind === 'arbitrary') pos = v.value;
      else if (isNumber(v.value))
        pos =
          !c.negative && (v.value === '0' || v.value === '1')
            ? `${v.value}deg`
            : `calc(1deg * ${c.negative ? `-${v.value}` : v.value})`;
      else pos = theme.resolve(['--mask-conic-position'], v.value) ?? null;
      if (!pos) return null;
      return [
        ...MASK_IMAGE_DECL,
        ['--bs-mask-conic', 'conic-gradient(var(--bs-mask-conic-stops, var(--bs-mask-conic-position)))'],
        ['--bs-mask-conic-position', pos],
      ];
    },
    { negative: true, atProperties: () => conicAtProps, values: ANGLES },
  );
  for (const kind of ['from', 'to'] as const) {
    r.functionalUtility(
      `mask-conic-${kind}`,
      (c, theme) => {
        const stop = stopValue(c, theme, kind, '--bs-mask-conic');
        return stop
          ? [
              ...MASK_IMAGE_DECL,
              [
                '--bs-mask-conic-stops',
                'from var(--bs-mask-conic-position), var(--bs-mask-conic-from-color) var(--bs-mask-conic-from-position), var(--bs-mask-conic-to-color) var(--bs-mask-conic-to-position)',
              ],
              ['--bs-mask-conic', 'conic-gradient(var(--bs-mask-conic-stops))'],
              ...stop,
            ]
          : null;
      },
      { negative: true, modifier: true, atProperties: () => conicAtProps, values: ['0%', '50%', '100%'] },
    );
  }
}
