import type { Value } from '../parse.js';
import type { Declaration, Registry } from '../registry.js';
import type { Theme } from '../theme/theme.js';
import { isInteger, isMultiple, keys, length, multiple, SAMPLE } from './values.js';

const STRETCH_WORDS = new Set(
  'normal ultra-condensed extra-condensed condensed semi-condensed semi-expanded expanded extra-expanded ultra-expanded'.split(
    ' ',
  ),
);
// Tailwind's numeric font-variant classes: each sets one variable of the composed font-variant-numeric.
const NUMERIC: Record<string, string> = {
  ordinal: '--bs-ordinal',
  'slashed-zero': '--bs-slashed-zero',
  'lining-nums': '--bs-numeric-figure',
  'oldstyle-nums': '--bs-numeric-figure',
  'proportional-nums': '--bs-numeric-spacing',
  'tabular-nums': '--bs-numeric-spacing',
  'diagonal-fractions': '--bs-numeric-fraction',
  'stacked-fractions': '--bs-numeric-fraction',
};
const NUMERIC_VARS = [...new Set(Object.values(NUMERIC))];
const FONT_VARIANT_NUMERIC = NUMERIC_VARS.map((v) => `var(${v}, )`).join(' ');

/** Static utilities that each set `prop` to their own name, or to `map[name]`. */
function each(r: Registry, prefix: string, props: string[], names: string, map: Record<string, string> = {}) {
  for (const n of names.split(' '))
    r.staticUtility(
      `${prefix}-${n}`,
      props.map((p) => [p, map[n] ?? n]),
    );
}

/** A root that takes an integer (`tab-4`) or an arbitrary value, written by `decls`. */
function integer(r: Registry, root: string, decls: (v: string) => Declaration[], values: string[]) {
  r.functionalUtility(
    root,
    (c) => {
      const v = c.value;
      return v && (v.kind === 'arbitrary' || isInteger(v.value)) ? decls(v.value) : null;
    },
    { values },
  );
}

/** A root that takes an arbitrary value only (`align-[4px]`). */
function arbitrary(r: Registry, root: string, prop: string) {
  r.functionalUtility(root, (c) => (c.value?.kind === 'arbitrary' ? [[prop, c.value.value]] : null));
}

const SIZE_WORDS = new Set('xx-small x-small small medium large x-large xx-large xxx-large smaller larger'.split(' '));

/** A line height from `--leading-*`, `none`, a spacing multiple or an arbitrary value. */
function leading(v: Value, theme: Theme): string | null {
  if (v.kind === 'arbitrary') return v.value;
  if (v.value === 'none') return '1';
  if (v.value === 'px') return '1px';
  return theme.resolve(['--leading'], v.value) ?? (isMultiple(v.value) ? multiple(v.value) : null);
}

export function typography(r: Registry): void {
  for (const a of ['left', 'center', 'right', 'justify', 'start', 'end'])
    r.staticUtility(`text-${a}`, [['text-align', a]]);
  r.staticUtility('italic', [['font-style', 'italic']]);
  r.staticUtility('not-italic', [['font-style', 'normal']]);
  for (const d of ['underline', 'line-through']) r.staticUtility(d, [['text-decoration-line', d]]);
  r.staticUtility('no-underline', [['text-decoration-line', 'none']]);
  for (const t of ['uppercase', 'lowercase', 'capitalize']) r.staticUtility(t, [['text-transform', t]]);
  r.staticUtility('normal-case', [['text-transform', 'none']]);
  r.staticUtility('truncate', [
    ['overflow', 'hidden'],
    ['text-overflow', 'ellipsis'],
    ['white-space', 'nowrap'],
  ]);
  for (const w of ['normal', 'nowrap', 'pre', 'pre-line', 'pre-wrap', 'break-spaces'])
    r.staticUtility(`whitespace-${w}`, [['white-space', w]]);
  each(r, 'text', ['text-wrap'], 'wrap nowrap balance pretty');
  each(r, 'text', ['text-overflow'], 'ellipsis clip');
  each(r, 'wrap', ['overflow-wrap'], 'normal break-word anywhere');
  each(r, 'hyphens', ['-webkit-hyphens', 'hyphens'], 'none manual auto');
  each(r, 'align', ['vertical-align'], 'baseline top middle bottom text-top text-bottom sub super');
  arbitrary(r, 'align', 'vertical-align');
  each(r, 'decoration', ['text-decoration-style'], 'solid double dotted dashed wavy');
  each(r, 'decoration', ['text-decoration-thickness'], 'auto from-font');
  r.staticUtility('antialiased', [
    ['-webkit-font-smoothing', 'antialiased'],
    ['-moz-osx-font-smoothing', 'grayscale'],
  ]);
  r.staticUtility('subpixel-antialiased', [
    ['-webkit-font-smoothing', 'auto'],
    ['-moz-osx-font-smoothing', 'auto'],
  ]);

  r.staticUtility('normal-nums', [['font-variant-numeric', 'normal']]);
  for (const [name, v] of Object.entries(NUMERIC))
    r.functionalUtility(
      name,
      (c) =>
        c.value
          ? null
          : [
              [v, name],
              ['font-variant-numeric', FONT_VARIANT_NUMERIC],
            ],
      { values: [''], atProperties: NUMERIC_VARS },
    );

  r.staticUtility('list-item', [['display', 'list-item']]);
  each(r, 'list', ['list-style-position'], 'inside outside');
  each(r, 'list', ['list-style-type'], 'none disc decimal');
  arbitrary(r, 'list', 'list-style-type');
  r.staticUtility('list-image-none', [['list-style-image', 'none']]);
  arbitrary(r, 'list-image', 'list-style-image');

  integer(r, 'tab', (v) => [['tab-size', v]], ['2', '4', '8']);
  integer(
    r,
    'line-clamp',
    (v) => [
      ['overflow', 'hidden'],
      ['display', '-webkit-box'],
      ['-webkit-box-orient', 'vertical'],
      ['-webkit-line-clamp', v],
    ],
    ['1', '6'],
  );
  r.staticUtility('line-clamp-none', [
    ['overflow', 'visible'],
    ['display', 'block'],
    ['-webkit-box-orient', 'horizontal'],
    ['-webkit-line-clamp', 'unset'],
  ]);

  r.functionalUtility(
    'indent',
    (c, theme) => {
      const v = length(c, theme, { keywords: { px: '1px' } });
      return v === null ? null : [['text-indent', v]];
    },
    { negative: true, values: SAMPLE },
  );

  r.functionalUtility(
    'underline-offset',
    (c) => {
      const v = c.value;
      if (!v) return null;
      if (v.kind === 'named' && v.value === 'auto') return c.negative ? null : [['text-underline-offset', 'auto']];
      const out = v.kind === 'arbitrary' ? v.value : isInteger(v.value) ? `${v.value}px` : null;
      return out ? [['text-underline-offset', c.negative ? `calc(${out} * -1)` : out]] : null;
    },
    { negative: true, values: ['auto', '0', '1', '2', '4', '8'] },
  );

  r.functionalUtility(
    'font',
    (c, theme) => {
      const v = c.value;
      if (!v) return null;
      let family: string | null | undefined;
      let weight: string | null | undefined;
      if (v.kind === 'arbitrary') {
        const isWeight = v.dataType ? v.dataType === 'number' : /^\d|^var\(/.test(v.value);
        if (isWeight) weight = v.value;
        else if (!v.dataType || v.dataType === 'family-name') family = v.value;
      } else if (!v.value.startsWith('weight-')) {
        family = theme.resolve(['--font'], v.value);
        if (!family) weight = theme.resolve(['--font-weight'], v.value);
      }
      if (family) return [['font-family', family]];
      return weight
        ? [
            ['--bs-font-weight', weight],
            ['font-weight', weight],
          ]
        : null;
    },
    {
      values: keys('--font')
        .filter((k) => !k.startsWith('weight-'))
        .concat(keys('--font-weight')),
      atProperties: ['--bs-font-weight'],
    },
  );

  r.functionalUtility(
    'font-stretch',
    (c) => {
      const v = c.value;
      if (!v) return null;
      if (v.kind === 'arbitrary' || STRETCH_WORDS.has(v.value)) return [['font-stretch', v.value]];
      const n = /^(\d+)%$/.exec(v.value)?.[1];
      return n && Number(n) >= 50 && Number(n) <= 200 ? [['font-stretch', v.value]] : null;
    },
    { values: ['50%', '100%', '200%', ...STRETCH_WORDS] },
  );

  r.functionalUtility(
    'leading',
    (c, theme) => {
      const v = c.value && leading(c.value, theme);
      return v
        ? [
            ['--bs-leading', v],
            ['line-height', v],
          ]
        : null;
    },
    { values: [...keys('--leading'), 'none', '6'], atProperties: ['--bs-leading'] },
  );

  r.functionalUtility(
    'tracking',
    (c, theme) => {
      const v = c.value;
      let out = v && (v.kind === 'arbitrary' ? v.value : theme.resolve(['--tracking'], v.value));
      if (out && c.negative) out = `calc(${out} * -1)`;
      return out
        ? [
            ['--bs-tracking', out],
            ['letter-spacing', out],
          ]
        : null;
    },
    { negative: true, values: keys('--tracking'), atProperties: ['--bs-tracking'] },
  );
}

/** `text-<size>` with an optional line-height modifier; null when the value is not a size. */
export function textSize(c: { value: Value; modifier: Value | null }, theme: Theme): [string, string][] | null {
  const v = c.value;
  let size: string | undefined;
  let lh: string | null | undefined;
  if (v.kind === 'arbitrary') {
    const isSize = v.dataType
      ? v.dataType !== 'color'
      : /^[-+.\d]|^(?:calc|min|max|clamp)\(/.test(v.value) || SIZE_WORDS.has(v.value);
    if (!isSize) return null;
    size = v.value;
  } else {
    size = theme.resolve(['--text'], v.value);
    if (!size) return null;
    const lhName = `--text-${v.value}--line-height`;
    if (theme.get(lhName) !== undefined) {
      lh = `var(--bs-leading, var(${lhName}))`;
    }
  }
  if (c.modifier) {
    lh = leading(c.modifier, theme);
    if (!lh) return null;
  }
  return lh
    ? [
        ['font-size', size],
        ['line-height', lh],
      ]
    : [['font-size', size]];
}
