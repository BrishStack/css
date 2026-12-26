export type Value =
  | { kind: 'named'; value: string; fraction: string | null }
  | { kind: 'arbitrary'; value: string; dataType: string | null };

export interface Candidate {
  raw: string;
  variants: string[];
  important: boolean;
  negative: boolean;
  root: string;
  value: Value | null;
  modifier: Value | null;
  property: { name: string; value: string } | null;
}

const DATA_TYPES = new Set(
  'length color number percentage url image position family-name absolute-size relative-size line-width bg-size integer angle'.split(
    ' ',
  ),
);
const CLOSE = new Set([')', ']']);
const MAX_VARIANTS = 16;
const MAX_ROOT = 64;

/**
 * The name before the `(` at `open`, read backwards; null if it may hold an escape. A space counts
 * when a hex digit precedes it, as it can end a hex escape (`u\72 l(`): the name is then what follows it.
 */
function functionName(value: string, open: number): string | null {
  let j = open;
  for (; j > 0; j--) {
    const c = value[j - 1] as string;
    if (/[\w\\-]/.test(c)) continue;
    if (c === ' ' && j > 1 && /[0-9a-fA-F]/.test(value[j - 2] as string)) continue;
    break;
  }
  const run = value.slice(j, open);
  return run.includes('\\') ? null : (run.split(' ').pop() as string);
}

/** True if the value is safe to place inside a declaration: balanced, no escape from it, no control character. */
export function validArbitrary(value: string): boolean {
  if (!value || [...value].some((ch) => ch < ' ' || ch === '\x7f')) return false;
  const stack: string[] = [];
  let quote = '';
  for (let i = 0; i < value.length; i++) {
    const c = value[i] as string;
    if (c === '<' || c === '@') return false;
    if (c === '\\') {
      if (i + 1 >= value.length) return false;
      i++; // the escaped character is never structural
      continue;
    }
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === ';' || c === '{' || c === '}') return false;
    else if (c === '/' && value[i + 1] === '*') return false;
    else if (c === '(') {
      // the CSS tokenizer reads an unquoted url( body differently from a string: follow it
      const ident = functionName(value, i);
      if (ident === null) return false; // escaped function name, e.g. u\72l(
      stack.push(')');
      if (ident.toLowerCase() === 'url') {
        let j = i + 1;
        while (value[j] === ' ') j++;
        if (value[j] !== '"' && value[j] !== "'") {
          const end = value.indexOf(')', j);
          if (end < 0) return false;
          const body = value.slice(j, end).replace(/ +$/, '');
          if (/[\s'"(\\]/.test(body)) return false;
          // no skip: the loop still checks the body and pops the stack at ')'
        }
      }
    } else if (c === '[') stack.push(']');
    else if (CLOSE.has(c) && stack.pop() !== c) return false;
  }
  return !quote && stack.length === 0;
}

/** Indexes of `ch` outside [] and (); null if brackets are unbalanced. */
function topLevel(s: string, ch: string): number[] | null {
  const at: number[] = [];
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '[' || c === '(') depth++;
    else if (c === ']' || c === ')') {
      if (--depth < 0) return null;
    } else if (c === ch && depth === 0) at.push(i);
  }
  return depth === 0 ? at : null;
}

/** `[...]` whose first bracket closes at the very last character. */
function wrapped(s: string, open: string, close: string): boolean {
  if (s[0] !== open || s.at(-1) !== close) return false;
  const inner = s.slice(1, -1);
  return topLevel(inner, '\0') !== null;
}

// Keep var()/env(), numbers with units and dashed idents (ease-in-out) whole; space the operators and commas.
const spaceMath = (s: string) =>
  s.replace(
    /(?:var|env)\([^)]*\)|[\d.]+[a-zA-Z%]*|(?<![\w%)])-{0,2}[a-zA-Z_][\w-]*|[a-zA-Z_][\w-]*|(?<=[\w%)])([+-])(?=[+-]?[\w.(])|\s*([*/])\s*|,\s*/g,
    (m, op, op2) => (op || op2 ? ` ${op || op2} ` : m.startsWith(',') ? ', ' : m),
  );

function decode(s: string): string {
  let out = '';
  let i = 0;
  const math = /(?<![\w-])(?:calc|min|max|clamp)\(/g;
  for (;;) {
    math.lastIndex = i;
    const m = math.exec(s);
    if (!m) break;
    const j = m.index;
    let depth = 0;
    let k = j + m[0].length - 1;
    for (; k < s.length; k++) {
      if (s[k] === '(') depth++;
      else if (s[k] === ')' && --depth === 0) break;
    }
    out += s.slice(i, j) + spaceMath(s.slice(j, k + 1));
    i = k + 1;
  }
  out += s.slice(i);
  // `_` is a space, `\_` a literal underscore; url(), in any case, keeps its underscores
  return out.replace(/(url\([^)]*\))|\\_|_/gi, (m, url) => url ?? (m === '_' ? ' ' : '_'));
}

function parseValue(s: string): Value | null {
  if (wrapped(s, '[', ']')) {
    let inner = s.slice(1, -1);
    if (!validArbitrary(inner)) return null;
    let dataType: string | null = null;
    const m = /^([a-z-]+):(.+)$/s.exec(inner);
    if (m && DATA_TYPES.has(m[1] as string)) {
      dataType = m[1] as string;
      inner = m[2] as string;
    }
    return { kind: 'arbitrary', value: decode(inner), dataType };
  }
  if (wrapped(s, '(', ')')) {
    const inner = s.slice(1, -1);
    return /^--[a-zA-Z0-9_-]+$/.test(inner) ? { kind: 'arbitrary', value: `var(${inner})`, dataType: null } : null;
  }
  // a trailing % for named percentages, as in font-stretch-50%
  return /^[a-zA-Z0-9._-]+%?$/.test(s) ? { kind: 'named', value: s, fraction: null } : null;
}

export function parseClass(raw: string, isRoot: (root: string) => boolean): Candidate | null {
  if (!raw) return null;
  const colons = topLevel(raw, ':');
  if (!colons) return null;
  const parts: string[] = [];
  let from = 0;
  for (const i of [...colons, raw.length]) {
    parts.push(raw.slice(from, i));
    from = i + 1;
  }
  let base = parts.pop() as string;
  const variants = parts;
  // A repeated variant adds nothing; the cap bounds the nesting compile and emit build.
  if (variants.length > MAX_VARIANTS || new Set(variants).size !== variants.length || variants.some((v) => !v))
    return null;

  let important = false;
  if (base.endsWith('!')) {
    important = true;
    base = base.slice(0, -1);
  } else if (base.startsWith('!')) {
    important = true;
    base = base.slice(1);
  }
  if (!base) return null;

  const cand = { raw, variants, important, negative: false, root: '', value: null, modifier: null, property: null };

  if (wrapped(base, '[', ']')) {
    const m = /^([a-zA-Z-][a-zA-Z0-9-]*):(.+)$/s.exec(base.slice(1, -1));
    if (!m || !validArbitrary(m[2] as string)) return null;
    return { ...cand, property: { name: m[1] as string, value: decode(m[2] as string) } };
  }

  const negative = base.startsWith('-');
  if (negative) base = base.slice(1);

  // longest root: the whole base, then each '-' from the right
  let root = isRoot(base) ? base : null;
  // a bare root with a modifier: bg-radial/oklch, shadow/50
  const bare = root === null ? (topLevel(base, '/') as number[]).at(-1) : undefined;
  if (bare !== undefined && isRoot(base.slice(0, bare))) {
    const modifier = parseValue(base.slice(bare + 1));
    return modifier && !negative ? { ...cand, root: base.slice(0, bare), modifier } : null;
  }
  let rest = '';
  if (root === null) {
    // Roots are short: looking past MAX_ROOT would make a long dashed class quadratic.
    for (let i = base.lastIndexOf('-', MAX_ROOT); i > 0; i = base.lastIndexOf('-', i - 1)) {
      if (isRoot(base.slice(0, i))) {
        root = base.slice(0, i);
        rest = base.slice(i + 1);
        break;
      }
    }
    if (root === null || !rest) return null;
  } else if (negative) return null; // a bare root has nothing to negate

  if (!rest) return { ...cand, root };
  if (/^\d+\/\d+$/.test(rest))
    return { ...cand, negative, root, value: { kind: 'named', value: rest, fraction: rest } };

  const slashes = topLevel(rest, '/') as number[]; // balanced: base passed the colon scan
  const slash = slashes.at(-1);
  let valueStr = rest;
  let modifier: Value | null = null;
  if (slash !== undefined) {
    valueStr = rest.slice(0, slash);
    modifier = parseValue(rest.slice(slash + 1));
    if (!modifier || !valueStr) return null;
  }
  const value = parseValue(valueStr);
  return value ? { ...cand, negative, root, value, modifier } : null;
}
