import type { Value } from '../parse.js';
import type { Registry } from '../registry.js';
import type { Theme } from '../theme/theme.js';
import { isMultiple, keys, multiple } from './values.js';

const STRETCH_WORDS = new Set(
  'normal ultra-condensed extra-condensed condensed semi-condensed semi-expanded expanded extra-expanded ultra-expanded'.split(
    ' ',
  ),
);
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
