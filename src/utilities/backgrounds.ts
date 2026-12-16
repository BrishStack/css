import type { Candidate, Value } from '../parse.js';
import { type Declaration, type Registry, SORT } from '../registry.js';
import { SPECIAL } from './color.js';
import { color, isColor, isInteger, keys } from './values.js';

const GRADIENT = [
  '--bs-gradient-position',
  '--bs-gradient-from',
  '--bs-gradient-via',
  '--bs-gradient-to',
  '--bs-gradient-stops',
  '--bs-gradient-via-stops',
  '--bs-gradient-from-position',
  '--bs-gradient-via-position',
  '--bs-gradient-to-position',
];
const STOPS =
  'var(--bs-gradient-via-stops, var(--bs-gradient-position), var(--bs-gradient-from) var(--bs-gradient-from-position), var(--bs-gradient-to) var(--bs-gradient-to-position))';
const VIA_STOPS =
  'var(--bs-gradient-position), var(--bs-gradient-from) var(--bs-gradient-from-position), var(--bs-gradient-via) var(--bs-gradient-via-position), var(--bs-gradient-to) var(--bs-gradient-to-position)';

const STATIC: Record<string, [string, string]> = {
  auto: ['background-size', 'auto'],
  cover: ['background-size', 'cover'],
  contain: ['background-size', 'contain'],
  fixed: ['background-attachment', 'fixed'],
  local: ['background-attachment', 'local'],
  scroll: ['background-attachment', 'scroll'],
  top: ['background-position', 'top'],
  'top-left': ['background-position', 'left top'],
  'top-right': ['background-position', 'right top'],
  bottom: ['background-position', 'bottom'],
  'bottom-left': ['background-position', 'left bottom'],
  'bottom-right': ['background-position', 'right bottom'],
  left: ['background-position', 'left'],
  right: ['background-position', 'right'],
  center: ['background-position', 'center'],
  repeat: ['background-repeat', 'repeat'],
  'no-repeat': ['background-repeat', 'no-repeat'],
  'repeat-x': ['background-repeat', 'repeat-x'],
  'repeat-y': ['background-repeat', 'repeat-y'],
  'repeat-round': ['background-repeat', 'round'],
  'repeat-space': ['background-repeat', 'space'],
  none: ['background-image', 'none'],
  'clip-border': ['background-clip', 'border-box'],
  'clip-padding': ['background-clip', 'padding-box'],
  'clip-content': ['background-clip', 'content-box'],
  'clip-text': ['background-clip', 'text'],
  'origin-border': ['background-origin', 'border-box'],
  'origin-padding': ['background-origin', 'padding-box'],
  'origin-content': ['background-origin', 'content-box'],
};

const NUM = String.raw`[+-]?\d*\.?\d+(?:[eE][+-]?\d+)?`;
const LENGTH = new RegExp(
  `^${NUM}(?:cm|mm|Q|in|pc|pt|px|em|ex|ch|cap|ic|rem|rex|rch|rcap|ric|lh|rlh|[sld]?v(?:w|h|i|b|min|max)|cq(?:w|h|i|b|min|max))$`,
);
const PERCENT = new RegExp(`^${NUM}%$`);
const ANGLE = new RegExp(`^${NUM}(?:deg|rad|grad|turn)$`);
const MATH = /(?:calc|min|max|clamp|mod|rem|sin|cos|tan|asin|acos|atan|atan2|pow|sqrt|hypot|log|exp|round)\(/;
const isLength = (s: string) => LENGTH.test(s) || MATH.test(s);
const isPercent = (s: string) => PERCENT.test(s) || MATH.test(s);

/** Split at top-level `sep`, outside parentheses. */
const split = (s: string, sep: string): string[] => {
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++;
    else if (s[i] === ')') depth--;
    else if (s[i] === sep && depth === 0) {
      out.push(s.slice(from, i));
      from = i + 1;
    }
  }
  return [...out, s.slice(from)].map((p) => p.trim()).filter(Boolean);
};

/** Tailwind's `image`, `position` and `bg-size` data types, in its order; a var() or anything else is a colour. */
function bgType(v: string): 'image' | 'position' | 'size' | null {
  if (v.startsWith('var(')) return null;
  const layers = split(v, ',');
  const image = (l: string) =>
    /^url\(.*\)$|^(?:repeating-)?(?:conic|linear|radial)-gradient\(|^(?:element|image|cross-fade|image-set)\(/.test(l);
  if (layers.some((l) => !l.startsWith('var(')) && layers.every((l) => l.startsWith('var(') || image(l)))
    return 'image';
  const words = split(v, ' ');
  if (
    words.some((w) => !w.startsWith('var(')) &&
    words.every(
      (w) => /^(?:center|top|right|bottom|left)$/.test(w) || w.startsWith('var(') || isLength(w) || isPercent(w),
    )
  )
    return 'position';
  const parts = layers.map((l) => split(l, ' '));
  const size =
    parts.every((p) => p.length <= 2) &&
    parts.some(
      (p) => /^(?:cover|contain)$/.test(p.join(' ')) || p.every((w) => w === 'auto' || isLength(w) || isPercent(w)),
    );
  return size ? 'size' : null;
}

/** Tailwind's interpolation for a gradient modifier: `in oklab` when there is none. */
function interpolation(m: Value | null): string {
  if (!m) return 'in oklab';
  if (m.kind === 'arbitrary') return m.value;
  return /^(?:longer|shorter|increasing|decreasing)$/.test(m.value) ? `in oklch ${m.value} hue` : `in ${m.value}`;
}

const DIRECTIONS: Record<string, string> = {
  'to-t': 'to top',
  'to-tr': 'to top right',
  'to-r': 'to right',
  'to-br': 'to bottom right',
  'to-b': 'to bottom',
  'to-bl': 'to bottom left',
  'to-l': 'to left',
  'to-tl': 'to top left',
};
const degrees = (n: string, negative: boolean) => (negative ? `calc(${n}deg * -1)` : `${n}deg`);
const ANGLES = ['0', '30', '60', '90', '120', '150', '180', '210', '240', '270', '300', '330'];

/** A colour stop or a stop position for `from`, `via` or `to`. */
function stop(c: Candidate, theme: Parameters<typeof color>[1]): { color: string } | { position: string } | null {
  const v = c.value;
  if (!v) return null;
  if (v.kind === 'arbitrary' && (v.dataType ? /^(?:length|percentage)$/.test(v.dataType) : !isColor(v)))
    return c.modifier ? null : { position: v.value };
  if (v.kind === 'named' && v.value.endsWith('%') && isInteger(v.value.slice(0, -1)))
    return c.modifier ? null : { position: v.value };
  const out = color(c, theme);
  return out ? { color: out } : null;
}

export function backgrounds(r: Registry): void {
  const palette = keys('--color');
  for (const [name, decl] of Object.entries(STATIC)) r.staticUtility(`bg-${name}`, [decl]);

  r.functionalUtility(
    'bg',
    (c, theme) => {
      const v = c.value;
      if (v?.kind === 'arbitrary') {
        const t = v.dataType ?? bgType(v.value);
        const prop =
          t === 'percentage' || t === 'position'
            ? 'background-position'
            : t === 'bg-size' || t === 'length' || t === 'size'
              ? 'background-size'
              : t === 'image' || t === 'url'
                ? 'background-image'
                : null;
        if (prop) return c.modifier ? null : [[prop, v.value]];
      }
      const out = color(c, theme);
      return out ? [['background-color', out]] : null;
    },
    { modifier: true, values: [...palette, ...SPECIAL] },
  );

  r.functionalUtility(
    'bg-linear',
    (c) => {
      const v = c.value;
      if (!v) return null;
      if (v.kind === 'arbitrary') {
        if (c.modifier) return null;
        const angle = (v.dataType ?? (ANGLE.test(v.value) ? 'angle' : null)) === 'angle';
        if (!angle && c.negative) return null;
        const pos = angle && c.negative ? `calc(${v.value} * -1)` : v.value;
        return [
          ['--bs-gradient-position', pos],
          ['background-image', `linear-gradient(var(--bs-gradient-stops,${pos}))`],
        ];
      }
      const dir = c.negative ? undefined : DIRECTIONS[v.value];
      const pos = dir ?? (isInteger(v.value) ? degrees(v.value, c.negative) : null);
      if (!pos) return null;
      return [
        ['--bs-gradient-position', `${pos} ${interpolation(c.modifier)}`],
        ['background-image', 'linear-gradient(var(--bs-gradient-stops))'],
        [SORT, ''], // counts as Tailwind's @supports fallback does, for its rule order; sorts nothing
      ];
    },
    { negative: true, modifier: true, values: [...Object.keys(DIRECTIONS), ...ANGLES] },
  );

  r.functionalUtility(
    'bg-conic',
    (c) => {
      const v = c.value;
      let pos: string | null = null;
      if (v?.kind === 'arbitrary') {
        if (c.modifier) return null;
        return [
          ['--bs-gradient-position', v.value],
          ['background-image', `conic-gradient(var(--bs-gradient-stops,${v.value}))`],
        ];
      }
      if (!v) pos = interpolation(c.modifier);
      else if (isInteger(v.value)) pos = `from ${degrees(v.value, c.negative)} ${interpolation(c.modifier)}`;
      if (!pos || (!v && c.negative)) return null;
      return [
        ['--bs-gradient-position', pos],
        ['background-image', 'conic-gradient(var(--bs-gradient-stops))'],
      ];
    },
    { negative: true, modifier: true, values: ['', ...ANGLES] },
  );

  r.functionalUtility(
    'bg-radial',
    (c) => {
      const v = c.value;
      if (v?.kind === 'named' || (v && c.modifier)) return null;
      const pos = v ? v.value : interpolation(c.modifier);
      return [
        ['--bs-gradient-position', pos],
        [
          'background-image',
          v ? `radial-gradient(var(--bs-gradient-stops,${pos}))` : 'radial-gradient(var(--bs-gradient-stops))',
        ],
      ];
    },
    { modifier: true, values: [''] },
  );

  // Bootstrap 5 defines a bs-prefixed `gradient` variable: each name here is written out in full, never built.
  const stops: Record<string, { color: Declaration[]; position: string }> = {
    from: {
      color: [
        [SORT, '--bs-gradient-from'],
        ['--bs-gradient-from', ''],
        ['--bs-gradient-stops', STOPS],
      ],
      position: '--bs-gradient-from-position',
    },
    via: {
      color: [
        [SORT, '--bs-gradient-via'],
        ['--bs-gradient-via', ''],
        ['--bs-gradient-via-stops', VIA_STOPS],
        ['--bs-gradient-stops', 'var(--bs-gradient-via-stops)'],
      ],
      position: '--bs-gradient-via-position',
    },
    to: {
      color: [
        [SORT, '--bs-gradient-to'],
        ['--bs-gradient-to', ''],
        ['--bs-gradient-stops', STOPS],
      ],
      position: '--bs-gradient-to-position',
    },
  };
  for (const [root, out] of Object.entries(stops))
    r.functionalUtility(
      root,
      (c, theme) => {
        const s = stop(c, theme);
        if (!s) return null;
        return 'color' in s ? out.color.map(([p, v]) => [p, v || s.color]) : [[out.position, s.position]];
      },
      {
        modifier: true,
        values: [...palette.filter((k) => /-500$/.test(k)), ...SPECIAL, '0%', '50%', '100%'],
        atProperties: GRADIENT,
      },
    );
  r.staticUtility('via-none', [['--bs-gradient-via-stops', 'initial']]);
}
