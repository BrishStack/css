import { type Declaration, type Registry, SORT } from '../registry.js';
import { isInteger, isNumber, keys, lengths, own, SAMPLE } from './values.js';

const INSET_KEYWORDS = { auto: 'auto', full: '100%', px: '1px' };
const INSET_VALUES = [...SAMPLE, 'auto', 'full', '1/2'];

export function layout(r: Registry): void {
  for (const d of [
    'block',
    'inline-block',
    'inline',
    'flex',
    'inline-flex',
    'grid',
    'inline-grid',
    'contents',
    'flow-root',
    'table',
    'inline-table',
    'table-caption',
    'table-cell',
    'table-column',
    'table-column-group',
    'table-footer-group',
    'table-header-group',
    'table-row',
    'table-row-group',
  ])
    r.staticUtility(d, [['display', d]]);
  r.staticUtility('hidden', [['display', 'none']]);
  for (const p of ['static', 'fixed', 'absolute', 'relative', 'sticky']) r.staticUtility(p, [['position', p]]);
  r.staticUtility('visible', [['visibility', 'visible']]);
  r.staticUtility('invisible', [['visibility', 'hidden']]);
  r.staticUtility('collapse', [['visibility', 'collapse']]);
  r.staticUtility('box-border', [['box-sizing', 'border-box']]);
  r.staticUtility('box-content', [['box-sizing', 'content-box']]);
  for (const v of ['auto', 'hidden', 'clip', 'visible', 'scroll']) {
    r.staticUtility(`overflow-${v}`, [['overflow', v]]);
    r.staticUtility(`overflow-x-${v}`, [['overflow-x', v]]);
    r.staticUtility(`overflow-y-${v}`, [['overflow-y', v]]);
  }

  lengths(
    r,
    {
      inset: ['inset'],
      'inset-x': ['inset-inline'],
      'inset-y': ['inset-block'],
      top: ['top'],
      right: ['right'],
      bottom: ['bottom'],
      left: ['left'],
      'inset-s': ['inset-inline-start'],
      'inset-e': ['inset-inline-end'],
      'inset-bs': ['inset-block-start'],
      'inset-be': ['inset-block-end'],
    },
    { keywords: INSET_KEYWORDS, fraction: true, negative: true },
    INSET_VALUES,
  );
  lengths(
    r,
    { start: ['inset-inline-start'], end: ['inset-inline-end'] },
    { keywords: INSET_KEYWORDS, fraction: true, negative: true, unfolded: true },
    INSET_VALUES,
  );

  r.functionalUtility(
    'z',
    (c) => {
      const v = c.value;
      if (!v) return null;
      if (v.kind === 'named' && v.value === 'auto') return c.negative ? null : [['z-index', 'auto']];
      if (v.kind === 'named' && !isInteger(v.value)) return null;
      return [['z-index', c.negative ? `calc(${v.value} * -1)` : v.value]];
    },
    { negative: true, values: ['0', '10', '20', '30', '40', '50', 'auto'] },
  );
  r.functionalUtility(
    'order',
    (c) => {
      const v = c.value;
      if (!v) return null;
      const fixed = v.kind === 'named' ? own(ORDER, v.value) : undefined;
      if (fixed) return c.negative ? null : [['order', fixed]];
      if (v.kind === 'named' && !isInteger(v.value)) return null;
      return [['order', c.negative ? `calc(${v.value} * -1)` : v.value]];
    },
    { negative: true, values: ['1', '12', 'first', 'last'] },
  );

  for (const f of ['left', 'right', 'none']) r.staticUtility(`float-${f}`, [['float', f]]);
  for (const f of ['left', 'right', 'none', 'both']) r.staticUtility(`clear-${f}`, [['clear', f]]);
  for (const side of ['start', 'end']) {
    r.staticUtility(`float-${side}`, [['float', `inline-${side}`]]);
    r.staticUtility(`clear-${side}`, [['clear', `inline-${side}`]]);
  }
  r.staticUtility('isolate', [['isolation', 'isolate']]);
  r.staticUtility('isolation-auto', [['isolation', 'auto']]);
  r.staticUtility('sr-only', [
    ['position', 'absolute'],
    ['width', '1px'],
    ['height', '1px'],
    ['padding', '0'],
    ['margin', '-1px'],
    ['overflow', 'hidden'],
    ['clip-path', 'inset(50%)'],
    ['white-space', 'nowrap'],
    ['border-width', '0'],
  ]);
  r.staticUtility('not-sr-only', [
    ['position', 'static'],
    ['width', 'auto'],
    ['height', 'auto'],
    ['padding', '0'],
    ['margin', '0'],
    ['overflow', 'visible'],
    ['clip-path', 'none'],
    ['white-space', 'normal'],
  ]);
  for (const b of ['slice', 'clone'])
    r.staticUtility(`box-decoration-${b}`, [
      ['-webkit-box-decoration-break', b],
      ['box-decoration-break', b],
    ]);
  for (const t of ['auto', 'fixed']) r.staticUtility(`table-${t}`, [['table-layout', t]]);

  // Tailwind's `container`: full width, capped at each breakpoint in turn, from the theme's breakpoints.
  r.functionalUtility(
    'container',
    (c, theme) => {
      if (c.value) return null;
      const decls: Declaration[] = [
        [SORT, '--bs-container-component'],
        ['width', '100%'],
      ];
      for (const bp of theme.namespace('--breakpoint').sort(compareBreakpoints))
        decls.push([`@media (width >= ${bp})`, ''], ['max-width', bp]);
      return decls;
    },
    { values: [''] },
  );

  r.functionalUtility(
    'aspect',
    (c, theme) => {
      const v = c.value;
      if (!v) return null;
      const m = c.modifier;
      // a ratio of two numbers: 4/3, or 1.5/2, which parses as a value and a modifier
      const ratio = v.kind !== 'named' ? null : (v.fraction ?? (m?.kind === 'named' ? `${v.value}/${m.value}` : null));
      if (ratio) return ratio.split('/').every(isNumber) ? [['aspect-ratio', ratio]] : null;
      if (m) return null;
      if (v.kind === 'arbitrary') return [['aspect-ratio', v.value]];
      const named = own(ASPECT, v.value) ?? theme.resolve(['--aspect'], v.value);
      return named ? [['aspect-ratio', named]] : null;
    },
    { modifier: true, values: ['auto', 'square', 'video', '4/3', '1.5/2'] },
  );
  r.functionalUtility(
    'columns',
    (c, theme) => {
      const v = c.value;
      if (!v) return null;
      if (v.kind === 'arbitrary') return [['columns', v.value]];
      const n =
        v.value === 'auto' || isInteger(v.value) ? v.value : theme.resolve(['--columns', '--container'], v.value);
      return n ? [['columns', n]] : null;
    },
    { values: ['1', '12', 'auto', ...keys('--container')] },
  );
  for (const f of ['contain', 'cover', 'fill', 'none', 'scale-down'])
    r.staticUtility(`object-${f}`, [['object-fit', f]]);
  r.functionalUtility(
    'object',
    (c, theme) => {
      const v = c.value;
      if (!v) return null;
      const at =
        v.kind === 'arbitrary' ? v.value : (own(POSITIONS, v.value) ?? theme.resolve(['--object-position'], v.value));
      return at ? [['object-position', at]] : null;
    },
    { values: Object.keys(POSITIONS) },
  );

  // functional, not static, so the classes that read or set the strictness register it
  r.functionalUtility('snap', (c) => (c.value?.kind === 'named' && own(SNAPS, c.value.value)) || null, {
    atProperties: [SNAP],
    values: Object.keys(SNAPS),
  });
  for (const v of ['auto', 'contain', 'none']) {
    r.staticUtility(`overscroll-${v}`, [['overscroll-behavior', v]]);
    r.staticUtility(`overscroll-x-${v}`, [['overscroll-behavior-x', v]]);
    r.staticUtility(`overscroll-y-${v}`, [['overscroll-behavior-y', v]]);
  }
  for (const b of ['auto', 'avoid', 'all', 'avoid-page', 'page', 'left', 'right', 'column']) {
    r.staticUtility(`break-before-${b}`, [['break-before', b]]);
    r.staticUtility(`break-after-${b}`, [['break-after', b]]);
  }
  for (const b of ['auto', 'avoid', 'avoid-page', 'avoid-column'])
    r.staticUtility(`break-inside-${b}`, [['break-inside', b]]);
  r.staticUtility('break-normal', [
    ['overflow-wrap', 'normal'],
    ['word-break', 'normal'],
  ]);
  r.staticUtility('break-all', [['word-break', 'break-all']]);
  r.staticUtility('break-words', [['overflow-wrap', 'break-word']]);
  r.staticUtility('break-keep', [['word-break', 'keep-all']]);
}

const ORDER: Record<string, string> = { first: '-9999', last: '9999' };
const ASPECT: Record<string, string> = { auto: 'auto', square: '1 / 1' };
const POSITIONS: Record<string, string> = {
  top: 'top',
  'top-left': 'left top',
  'top-right': 'right top',
  bottom: 'bottom',
  'bottom-left': 'left bottom',
  'bottom-right': 'right bottom',
  left: 'left',
  right: 'right',
  center: 'center',
};
const SNAP = '--bs-scroll-snap-strictness';
const SNAPS: Record<string, Declaration[]> = {
  none: [['scroll-snap-type', 'none']],
  x: [['scroll-snap-type', `x var(${SNAP})`]],
  y: [['scroll-snap-type', `y var(${SNAP})`]],
  both: [['scroll-snap-type', `both var(${SNAP})`]],
  mandatory: [[SNAP, 'mandatory']],
  proximity: [[SNAP, 'proximity']],
  start: [['scroll-snap-align', 'start']],
  end: [['scroll-snap-align', 'end']],
  center: [['scroll-snap-align', 'center']],
  'align-none': [['scroll-snap-align', 'none']],
  normal: [['scroll-snap-stop', 'normal']],
  always: [['scroll-snap-stop', 'always']],
};

/** Tailwind's breakpoint order: by unit (or function name), then by number. */
function compareBreakpoints(a: string, b: string): number {
  if (a === b) return 0;
  const unit = (v: string) => (v.includes('(') ? v.slice(0, v.indexOf('(')) : v.replace(/[\d.]+/g, ''));
  const [ua, ub] = [unit(a), unit(b)];
  const d = (ua === ub ? 0 : ua < ub ? -1 : 1) || Number.parseFloat(a) - Number.parseFloat(b);
  return Number.isNaN(d) ? (a < b ? -1 : 1) : d;
}
