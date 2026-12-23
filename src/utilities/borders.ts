import type { Declaration, Registry } from '../registry.js';
import { color, isColor, isInteger, keys, length, SAMPLE } from './values.js';

// Bootstrap 5 already defines the bs-prefixed border-style variable, so ours takes another name.
export const STYLE = '--bs-border-line-style';
const LINE_WIDTHS = new Set(['thin', 'medium', 'thick']);

const SIDES: Record<string, string> = {
  '': 'border',
  x: 'border-inline',
  y: 'border-block',
  t: 'border-top',
  r: 'border-right',
  b: 'border-bottom',
  l: 'border-left',
  s: 'border-inline-start',
  e: 'border-inline-end',
  bs: 'border-block-start',
  be: 'border-block-end',
};

const CORNERS: Record<string, string[]> = {
  '': ['border-radius'],
  t: ['border-top-left-radius', 'border-top-right-radius'],
  r: ['border-top-right-radius', 'border-bottom-right-radius'],
  b: ['border-bottom-right-radius', 'border-bottom-left-radius'],
  l: ['border-top-left-radius', 'border-bottom-left-radius'],
  tl: ['border-top-left-radius'],
  tr: ['border-top-right-radius'],
  br: ['border-bottom-right-radius'],
  bl: ['border-bottom-left-radius'],
  s: ['border-start-start-radius', 'border-end-start-radius'],
  e: ['border-start-end-radius', 'border-end-end-radius'],
  ss: ['border-start-start-radius'],
  se: ['border-start-end-radius'],
  ee: ['border-end-end-radius'],
  es: ['border-end-start-radius'],
};
const SPACING = ['--bs-border-spacing-x', '--bs-border-spacing-y'];

export function borders(r: Registry): void {
  r.staticUtility('border-collapse', [['border-collapse', 'collapse']]);
  r.staticUtility('border-separate', [['border-collapse', 'separate']]);
  const spacing = {
    'border-spacing': SPACING,
    'border-spacing-x': SPACING.slice(0, 1),
    'border-spacing-y': SPACING.slice(1),
  };
  for (const [root, vars] of Object.entries(spacing))
    r.functionalUtility(
      root,
      (c, theme) => {
        const v = length(c, theme, { keywords: { px: '1px' } });
        if (v === null) return null;
        return [...vars.map((p): Declaration => [p, v]), ['border-spacing', `var(${SPACING[0]}) var(${SPACING[1]})`]];
      },
      { values: SAMPLE, atProperties: SPACING },
    );
  for (const s of ['solid', 'dashed', 'dotted', 'double', 'hidden', 'none'])
    r.staticUtility(`border-${s}`, [
      [STYLE, s],
      ['border-style', s],
    ]);

  for (const [side, prop] of Object.entries(SIDES)) {
    r.functionalUtility(
      side ? `border-${side}` : 'border',
      (c, theme) => {
        const v = c.value;
        let width: string | null = null;
        if (!v) width = '1px';
        else if (v.kind === 'named' && isInteger(v.value)) width = `${v.value}px`;
        else if (v.kind === 'arbitrary' && (!isColor(v) || (!v.dataType && LINE_WIDTHS.has(v.value)))) width = v.value;
        if (width !== null)
          return c.modifier
            ? null
            : [
                [`${prop}-style`, `var(${STYLE})`],
                [`${prop}-width`, width],
              ];
        const out = color(c, theme);
        return out ? [[`${prop}-color`, out]] : null;
      },
      {
        modifier: true,
        atProperties: [STYLE],
        values: side ? ['', '2'] : ['', '0', '2', '4', '8', 'black', 'white', 'chili-500', 'cobalt-500', 'current'],
      },
    );
  }

  for (const [corner, props] of Object.entries(CORNERS)) {
    r.functionalUtility(
      corner ? `rounded-${corner}` : 'rounded',
      (c, theme) => {
        const v = c.value;
        let out: string | undefined;
        if (!v) out = theme.get('--radius');
        else if (v.kind === 'arbitrary') out = v.value;
        else if (v.value === 'none') out = '0';
        else if (v.value === 'full') out = 'calc(infinity * 1px)';
        else out = theme.resolve(['--radius'], v.value);
        return out ? props.map((p) => [p, out]) : null;
      },
      { values: corner ? ['', 'lg'] : ['', 'none', 'full', ...keys('--radius')] },
    );
  }
}
