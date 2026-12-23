import type { Registry } from '../registry.js';
import { color, isNumber } from './values.js';

const CURSORS = [
  'auto',
  'default',
  'pointer',
  'wait',
  'text',
  'move',
  'help',
  'not-allowed',
  'none',
  'context-menu',
  'progress',
  'cell',
  'crosshair',
  'vertical-text',
  'alias',
  'copy',
  'no-drop',
  'grab',
  'grabbing',
  'all-scroll',
  'col-resize',
  'row-resize',
  'n-resize',
  'e-resize',
  's-resize',
  'w-resize',
  'ne-resize',
  'nw-resize',
  'se-resize',
  'sw-resize',
  'ew-resize',
  'ns-resize',
  'nesw-resize',
  'nwse-resize',
  'zoom-in',
  'zoom-out',
];

const TOUCH_PROPS = ['--bs-pan-x', '--bs-pan-y', '--bs-pinch-zoom'];
const TOUCH_STACK = 'var(--bs-pan-x, ) var(--bs-pan-y, ) var(--bs-pinch-zoom, )';
const CONTAIN_PROPS = ['--bs-contain-size', '--bs-contain-layout', '--bs-contain-paint', '--bs-contain-style'];
const CONTAIN_STACK =
  'var(--bs-contain-size, ) var(--bs-contain-layout, ) var(--bs-contain-paint, ) var(--bs-contain-style, )';
const SCROLLBAR_COLOR_PROPS = ['--bs-scrollbar-thumb', '--bs-scrollbar-track'];
const ZOOMS = ['50', '75', '90', '95', '100', '105', '110', '125', '150', '200'];

/** Interactivity, scrollbars, containment, zoom and miscellaneous Tailwind utilities. */
export function interactivity(r: Registry): void {
  // cursor
  for (const c of CURSORS) r.staticUtility(`cursor-${c}`, [['cursor', c]]);
  r.functionalUtility(
    'cursor',
    (c, theme) => {
      if (!c.value) return null;
      const v = c.value.kind === 'arbitrary' ? c.value.value : theme.resolve(['--cursor'], c.value.value);
      return v ? [['cursor', v]] : null;
    },
    { values: [] },
  );

  // touch-action
  for (const t of ['auto', 'none', 'manipulation']) r.staticUtility(`touch-${t}`, [['touch-action', t]]);
  for (const dir of ['x', 'left', 'right']) {
    r.functionalUtility(
      `touch-pan-${dir}`,
      (c) =>
        c.value
          ? null
          : [
              ['--bs-pan-x', `pan-${dir}`],
              ['touch-action', TOUCH_STACK],
            ],
      { atProperties: () => TOUCH_PROPS, values: [''] },
    );
  }
  for (const dir of ['y', 'up', 'down']) {
    r.functionalUtility(
      `touch-pan-${dir}`,
      (c) =>
        c.value
          ? null
          : [
              ['--bs-pan-y', `pan-${dir}`],
              ['touch-action', TOUCH_STACK],
            ],
      { atProperties: () => TOUCH_PROPS, values: [''] },
    );
  }
  r.functionalUtility(
    'touch-pinch-zoom',
    (c) =>
      c.value
        ? null
        : [
            ['--bs-pinch-zoom', 'pinch-zoom'],
            ['touch-action', TOUCH_STACK],
          ],
    { atProperties: () => TOUCH_PROPS, values: [''] },
  );

  // zoom
  r.functionalUtility(
    'zoom',
    (c) => {
      const v = c.value;
      if (!v) return null;
      if (v.kind === 'arbitrary') return [['zoom', v.value]];
      return isNumber(v.value) ? [['zoom', `${v.value}%`]] : null;
    },
    { values: ZOOMS },
  );

  // contain
  for (const k of ['none', 'content', 'strict']) r.staticUtility(`contain-${k}`, [['contain', k]]);
  for (const [k, prop] of [
    ['size', 'size'],
    ['inline-size', 'size'],
    ['layout', 'layout'],
    ['paint', 'paint'],
    ['style', 'style'],
  ] as const) {
    r.functionalUtility(
      `contain-${k}`,
      (c) =>
        c.value
          ? null
          : [
              [`--bs-contain-${prop}`, k],
              ['contain', CONTAIN_STACK],
            ],
      { atProperties: () => CONTAIN_PROPS, values: [''] },
    );
  }

  // color-scheme
  for (const [k, val] of [
    ['normal', 'normal'],
    ['dark', 'dark'],
    ['light', 'light'],
    ['light-dark', 'light dark'],
    ['only-dark', 'only dark'],
    ['only-light', 'only light'],
  ] as const)
    r.staticUtility(`scheme-${k}`, [['color-scheme', val]]);

  // resize, user-select, @container, appearance, caption, field-sizing, forced-color-adjust, pointer-events, scroll-behavior, overline
  r.staticUtility('resize', [['resize', 'both']]);
  r.staticUtility('resize-none', [['resize', 'none']]);
  r.staticUtility('resize-x', [['resize', 'horizontal']]);
  r.staticUtility('resize-y', [['resize', 'vertical']]);

  for (const s of ['none', 'text', 'all', 'auto'])
    r.staticUtility(`select-${s}`, [
      ['-webkit-user-select', s],
      ['user-select', s],
    ]);

  r.staticUtility('@container', [['container-type', 'inline-size']]);
  r.staticUtility('@container-normal', [['container-type', 'normal']]);

  r.staticUtility('appearance-none', [['appearance', 'none']]);
  r.staticUtility('appearance-auto', [['appearance', 'auto']]);

  r.staticUtility('caption-top', [['caption-side', 'top']]);
  r.staticUtility('caption-bottom', [['caption-side', 'bottom']]);

  r.staticUtility('field-sizing-content', [['field-sizing', 'content']]);
  r.staticUtility('field-sizing-fixed', [['field-sizing', 'fixed']]);

  r.staticUtility('forced-color-adjust-auto', [['forced-color-adjust', 'auto']]);
  r.staticUtility('forced-color-adjust-none', [['forced-color-adjust', 'none']]);

  r.staticUtility('pointer-events-auto', [['pointer-events', 'auto']]);
  r.staticUtility('pointer-events-none', [['pointer-events', 'none']]);

  r.staticUtility('scroll-auto', [['scroll-behavior', 'auto']]);
  r.staticUtility('scroll-smooth', [['scroll-behavior', 'smooth']]);

  r.staticUtility('overline', [['text-decoration-line', 'overline']]);

  // scrollbar
  for (const w of ['auto', 'none', 'thin']) r.staticUtility(`scrollbar-${w}`, [['scrollbar-width', w]]);
  r.staticUtility('scrollbar-gutter-auto', [['scrollbar-gutter', 'auto']]);
  r.staticUtility('scrollbar-gutter-stable', [['scrollbar-gutter', 'stable']]);
  r.staticUtility('scrollbar-gutter-both', [['scrollbar-gutter', 'stable both-edges']]);
  for (const part of ['thumb', 'track'] as const) {
    r.functionalUtility(
      `scrollbar-${part}`,
      (c, theme) => {
        const out = color(c, theme);
        return out
          ? [
              [`--bs-scrollbar-${part}`, out],
              ['scrollbar-color', 'var(--bs-scrollbar-thumb) var(--bs-scrollbar-track)'],
            ]
          : null;
      },
      { modifier: true, atProperties: () => SCROLLBAR_COLOR_PROPS, values: ['transparent', 'inherit', 'chili-500'] },
    );
  }
}
