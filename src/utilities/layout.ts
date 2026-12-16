import type { Registry } from '../registry.js';
import { isInteger, lengths, SAMPLE } from './values.js';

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
}
