import type { Candidate, Value } from '../parse.js';
import type { Registry } from '../registry.js';
import { defaultTheme } from '../theme/defaults.js';
import type { Theme } from '../theme/theme.js';

/** Keys of a theme namespace in the default theme: `keys('--radius')` gives `xs sm …`. */
export const keys = (ns: string): string[] =>
  [...defaultTheme.keys()]
    .filter((k) => k.startsWith(`${ns}-`) && !k.includes('--', 2))
    .map((k) => k.slice(ns.length + 1));

/** Spacing samples for list(). */
export const SAMPLE = ['0', '0.5', '1', '2', '4', '8', 'px'];

/** `map[key]` for the map's own keys only: a class like `text-constructor` must not reach Object.prototype. */
export const own = <T>(map: Record<string, T>, key: string): T | undefined =>
  Object.hasOwn(map, key) ? map[key] : undefined;

const NUMBER = /^(?:0|[1-9]\d*)(?:\.\d+)?$/;
/** A named number Tailwind accepts as a multiplier: a multiple of 0.25. */
export const isMultiple = (v: string) => NUMBER.test(v) && Number.isInteger(Number(v) * 4);
export const isNumber = (v: string) => NUMBER.test(v);
export const isInteger = (v: string) => /^(?:0|[1-9]\d*)$/.test(v);

/** `calc(var(--spacing) * n)`, folded at 0 and 1 as Tailwind does unless `unfolded`. */
export function multiple(n: string, negative = false, unfolded = false): string {
  if (!unfolded && Number(n) === 0) return '0px';
  if (!unfolded && !negative && Number(n) === 1) return 'var(--spacing)';
  return `calc(var(--spacing) * ${negative ? '-' : ''}${n})`;
}

/** The negative of a value, as Tailwind writes it; null for keywords. */
export function negate(v: string): string | null {
  if (v === '1px' || v === '100%') return `-${v}`;
  return /^[a-z-]+$/.test(v) ? null : `calc(${v} * -1)`;
}

export interface LengthOptions {
  keywords?: Record<string, string>;
  spacing?: boolean;
  fraction?: boolean;
  container?: boolean;
  /** Tailwind's `start-*` and `end-*` skip its folding and write fractions unspaced. */
  unfolded?: boolean;
}

/** A length from spacing, a fraction, a keyword, a container size or an arbitrary value; negated if asked. */
export function length(c: Candidate, theme: Theme, opts: LengthOptions): string | null {
  const v = c.value;
  if (!v) return null;
  let out: string | null | undefined;
  if (v.kind === 'arbitrary') return c.negative ? `calc(${v.value} * -1)` : v.value;
  if (v.fraction) {
    if (!opts.fraction) return null;
    out = `calc(${opts.unfolded ? v.fraction : v.fraction.replace('/', ' / ')} * 100%)`;
  } else if (opts.keywords && Object.hasOwn(opts.keywords, v.value)) out = opts.keywords[v.value];
  else if (opts.spacing !== false && isMultiple(v.value)) return multiple(v.value, c.negative, opts.unfolded);
  else if (opts.container) out = theme.resolve(['--container'], v.value);
  if (!out) return null;
  return c.negative ? negate(out) : out;
}

/** Register a utility per root that sets each of its properties to one length. */
export function lengths(
  r: Registry,
  map: Record<string, string[]>,
  opts: LengthOptions & { negative?: boolean },
  values: string[],
) {
  for (const [root, props] of Object.entries(map)) {
    r.functionalUtility(
      root,
      (c, theme) => {
        const v = length(c, theme, opts);
        return v === null ? null : props.map((p) => [p, v]);
      },
      { negative: opts.negative ?? false, values },
    );
  }
}

/** Is an arbitrary value a colour rather than a length? An unknown word or var() counts as colour, as in Tailwind. */
export function isColor(v: Value & { kind: 'arbitrary' }): boolean {
  if (v.dataType) return v.dataType === 'color';
  return !/^[-+.\d]|^(?:calc|min|max|clamp)\(/.test(v.value);
}

const SPECIAL: Record<string, string> = { inherit: 'inherit', current: 'currentcolor', transparent: 'transparent' };

/** A colour, mixed with transparent for an opacity modifier. */
export function color(c: Candidate, theme: Theme): string | null {
  const v = c.value;
  if (!v) return null;
  const base = v.kind === 'arbitrary' ? v.value : (own(SPECIAL, v.value) ?? theme.resolve(['--color'], v.value));
  if (!base || !c.modifier) return base ?? null;
  const m = c.modifier;
  let alpha: string | null = null;
  if (m.kind === 'named') alpha = isMultiple(m.value) ? `${m.value}%` : null;
  else alpha = NUMBER.test(m.value.replace(/^\./, '0.')) ? `${+(Number(m.value) * 100).toFixed(6)}%` : m.value;
  return alpha && `color-mix(in oklab, ${base} ${alpha}, transparent)`;
}

/** Split at top-level occurrences of `sep` (outside parentheses). */
export function split(s: string, sep: string): string[] {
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
}
