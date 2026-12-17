import type { Candidate } from '../parse.js';
import type { Declaration, Registry } from '../registry.js';
import { isInteger, isMultiple, multiple, own } from './values.js';

type Bare = (v: string) => string | null;

/**
 * Tailwind's functional grid utility: a static keyword (never negated), a theme key, a bare value, or an
 * arbitrary value; negated as `calc(v * -1)` where `negative` allows it.
 */
function utility(
  r: Registry,
  root: string,
  prop: string,
  opts: { statics: Record<string, string>; ns?: string; bare: Bare; wrap?: (v: string) => string; negative?: boolean },
  values: string[],
) {
  const wrap = opts.wrap ?? ((v: string) => v);
  r.functionalUtility(
    root,
    (c: Candidate, theme): Declaration[] | null => {
      const v = c.value;
      if (!v) return null;
      let out: string | null | undefined;
      if (v.kind === 'arbitrary') out = v.value;
      else {
        const fixed = own(opts.statics, v.value);
        if (fixed) return c.negative ? null : [[prop, fixed]];
        out = (opts.ns && theme.resolve([opts.ns], v.value)) || opts.bare(v.value);
      }
      if (!out) return null;
      return [[prop, wrap(c.negative ? `calc(${out} * -1)` : out)]];
    },
    { negative: opts.negative ?? false, values },
  );
}

const integer: Bare = (v) => (isInteger(v) ? v : null);
const span = (v: string) => `span ${v} / span ${v}`;

export function grid(r: Registry): void {
  for (const [root, prop] of [
    ['grid-cols', 'grid-template-columns'],
    ['grid-rows', 'grid-template-rows'],
  ] as const)
    utility(
      r,
      root,
      prop,
      {
        statics: { none: 'none', subgrid: 'subgrid' },
        ns: `--${prop}`,
        bare: (v) => (isInteger(v) && v !== '0' ? `repeat(${v}, minmax(0, 1fr))` : null),
      },
      ['1', '12', 'none', 'subgrid'],
    );

  for (const [root, prop] of [
    ['col', 'grid-column'],
    ['row', 'grid-row'],
  ] as const) {
    const auto = { auto: 'auto' };
    utility(r, root, prop, { statics: auto, ns: `--${prop}`, bare: integer, negative: true }, ['auto', '1']);
    utility(r, `${root}-span`, prop, { statics: { full: '1 / -1' }, bare: integer, wrap: span }, ['1', '12', 'full']);
    for (const edge of ['start', 'end'])
      utility(
        r,
        `${root}-${edge}`,
        `${prop}-${edge}`,
        { statics: auto, ns: `--${prop}-${edge}`, bare: integer, negative: true },
        ['auto', '1', '13'],
      );
  }

  const flows: Record<string, string> = {
    row: 'row',
    col: 'column',
    dense: 'dense',
    'row-dense': 'row dense',
    'col-dense': 'column dense',
  };
  for (const [name, flow] of Object.entries(flows)) r.staticUtility(`grid-flow-${name}`, [['grid-auto-flow', flow]]);

  for (const [root, prop] of [
    ['auto-cols', 'grid-auto-columns'],
    ['auto-rows', 'grid-auto-rows'],
  ] as const)
    utility(
      r,
      root,
      prop,
      {
        statics: { auto: 'auto', min: 'min-content', max: 'max-content', fr: 'minmax(0, 1fr)' },
        ns: `--${prop}`,
        bare: (v) => (isMultiple(v) ? multiple(v) : null),
      },
      ['auto', 'min', 'max', 'fr', '4'],
    );

  const place = (prefix: string, prop: string, map: Record<string, string>) => {
    for (const [name, value] of Object.entries(map)) r.staticUtility(`${prefix}-${name}`, [[prop, value]]);
  };
  const safe = { 'center-safe': 'safe center', 'end-safe': 'safe end' };
  place('place-content', 'place-content', {
    center: 'center',
    start: 'start',
    end: 'end',
    ...safe,
    between: 'space-between',
    around: 'space-around',
    evenly: 'space-evenly',
    baseline: 'baseline',
    stretch: 'stretch',
  });
  place('place-items', 'place-items', {
    center: 'center',
    start: 'start',
    end: 'end',
    ...safe,
    baseline: 'baseline',
    stretch: 'stretch',
  });
  place('place-self', 'place-self', {
    auto: 'auto',
    start: 'start',
    end: 'end',
    center: 'center',
    ...safe,
    stretch: 'stretch',
  });
  place('justify-items', 'justify-items', {
    normal: 'normal',
    center: 'center',
    start: 'start',
    end: 'end',
    ...safe,
    stretch: 'stretch',
  });
  // Tailwind's justify-self writes flex-start and flex-end, unlike justify-items
  place('justify-self', 'justify-self', {
    auto: 'auto',
    start: 'flex-start',
    end: 'flex-end',
    center: 'center',
    'end-safe': 'safe flex-end',
    'center-safe': 'safe center',
    stretch: 'stretch',
  });
}
