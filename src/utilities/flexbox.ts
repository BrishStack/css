import type { Candidate } from '../parse.js';
import type { Declaration, Registry } from '../registry.js';
import { isInteger, keys, lengths, SAMPLE } from './values.js';

const ALIGN: Record<string, string> = {
  start: 'flex-start',
  end: 'flex-end',
  center: 'center',
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly',
  stretch: 'stretch',
  baseline: 'baseline',
  auto: 'auto',
  normal: 'normal',
  'center-safe': 'safe center',
  'end-safe': 'safe flex-end',
  'baseline-last': 'last baseline',
};
const align = (r: Registry, prefix: string, prop: string, names: string) => {
  for (const n of names.split(' ')) r.staticUtility(`${prefix}-${n}`, [[prop, ALIGN[n] as string]]);
};

/** An integer or arbitrary value; `bare` when the root stands alone. */
const factor =
  (prop: string, bare: string) =>
  (c: Candidate): Declaration[] | null => {
    const v = c.value;
    if (!v) return bare ? [[prop, bare]] : null;
    return v.kind === 'arbitrary' || isInteger(v.value) ? [[prop, v.value]] : null;
  };

export function flexbox(r: Registry): void {
  r.staticUtility('flex-row', [['flex-direction', 'row']]);
  r.staticUtility('flex-row-reverse', [['flex-direction', 'row-reverse']]);
  r.staticUtility('flex-col', [['flex-direction', 'column']]);
  r.staticUtility('flex-col-reverse', [['flex-direction', 'column-reverse']]);
  for (const w of ['wrap', 'nowrap', 'wrap-reverse']) r.staticUtility(`flex-${w}`, [['flex-wrap', w]]);
  r.staticUtility('flex-auto', [['flex', 'auto']]);
  r.staticUtility('flex-initial', [['flex', '0 auto']]);
  r.staticUtility('flex-none', [['flex', 'none']]);
  r.functionalUtility(
    'flex',
    (c) => {
      const v = c.value;
      if (v?.kind === 'named' && v.fraction) return [['flex', `calc(${v.fraction} * 100%)`]]; // unspaced, as Tailwind writes it
      return factor('flex', '')(c);
    },
    { values: ['1'] },
  );
  r.functionalUtility('grow', factor('flex-grow', '1'), { values: ['', '0'] });
  r.functionalUtility('shrink', factor('flex-shrink', '1'), { values: ['', '0'] });
  lengths(
    r,
    { basis: ['flex-basis'] },
    { keywords: { auto: 'auto', full: '100%', px: '1px' }, fraction: true, container: true },
    [...SAMPLE, 'auto', 'full', '1/2', ...keys('--container')],
  );

  align(
    r,
    'justify',
    'justify-content',
    'normal start end center between around evenly stretch baseline center-safe end-safe',
  );
  align(r, 'items', 'align-items', 'start end center baseline stretch baseline-last center-safe end-safe');
  align(r, 'self', 'align-self', 'auto start end center stretch baseline baseline-last center-safe end-safe');
  align(
    r,
    'content',
    'align-content',
    'normal start end center between around evenly baseline stretch center-safe end-safe',
  );

  // `content-*` is also the `content` property: arbitrary values and `none`, through Tailwind's --tw-content.
  r.staticUtility('content-none', [
    ['--bs-content', 'none'],
    ['content', 'none'],
  ]);
  r.functionalUtility(
    'content',
    (c) =>
      c.value?.kind === 'arbitrary'
        ? [
            ['--bs-content', c.value.value],
            ['content', 'var(--bs-content)'],
          ]
        : null,
    { atProperties: ['--bs-content'] },
  );

  lengths(r, { gap: ['gap'], 'gap-x': ['column-gap'], 'gap-y': ['row-gap'] }, { keywords: { px: '1px' } }, SAMPLE);
}
