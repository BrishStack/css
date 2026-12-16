export interface Statement {
  /** Everything before the block or the `;`, trimmed. */
  prelude: string;
  /** The text between the braces, or null for a statement ending in `;`. */
  block: string | null;
  /** The statement as written. */
  text: string;
  start: number;
  end: number;
  /** Index of the block's first character, or -1. */
  open: number;
}

export interface Config {
  imported: boolean;
  theme: [string, string][];
  /** `@charset` and other `@import` statements, which browsers only apply before every other rule. */
  hoisted: string[];
  /** The input's other statements, unchanged. */
  rest: string[];
  warnings: string[];
}

/** Index just past the string, comment or escape starting at i, or i if there is none. */
function skip(css: string, i: number): number {
  const c = css[i];
  if (c === '/' && css[i + 1] === '*') {
    const end = css.indexOf('*/', i + 2);
    return end < 0 ? css.length : end + 2;
  }
  if (c === '\\') return Math.min(i + 2, css.length); // an escaped character is never structural
  if (c !== '"' && c !== "'") return i;
  for (let j = i + 1; j < css.length; j++) {
    if (css[j] === '\\') j++;
    else if (css[j] === c || css[j] === '\n') return j + 1;
  }
  return css.length;
}

/** Splits a stylesheet into its top-level statements, skipping comments between them. */
export function scan(css: string): Statement[] {
  const out: Statement[] = [];
  let i = 0;
  while (i < css.length) {
    if (/\s/.test(css[i] as string)) {
      i++;
      continue;
    }
    if (css.startsWith('/*', i)) {
      i = skip(css, i);
      continue;
    }
    const start = i;
    let depth = 0; // ( and [ in the prelude, { inside the block
    let open = -1;
    for (; i < css.length; i++) {
      const j = skip(css, i);
      if (j !== i) {
        i = j - 1;
        continue;
      }
      const c = css[i];
      if (open < 0) {
        if (c === '(' || c === '[') depth++;
        else if ((c === ')' || c === ']') && depth > 0) depth--;
        else if (depth === 0 && c === ';') break;
        else if (depth === 0 && c === '{') {
          open = i;
          depth = 1;
        }
      } else if (c === '{') depth++;
      else if (c === '}' && --depth === 0) break;
    }
    const end = Math.min(i + 1, css.length);
    const prelude = css.slice(start, open < 0 ? i : open).trim();
    out.push({
      prelude,
      block: open < 0 ? null : css.slice(open + 1, i),
      text: css.slice(start, end).trim(),
      start,
      end,
      open: open < 0 ? -1 : open + 1,
    });
    i = end;
  }
  return out;
}

/** `name: value` pairs of a declaration block, comments removed. */
export function declarations(block: string): [string, string][] {
  const out: [string, string][] = [];
  let buf = '';
  let depth = 0;
  const flush = () => {
    const colon = buf.indexOf(':');
    if (colon > 0) out.push([buf.slice(0, colon).trim(), buf.slice(colon + 1).trim()]);
    buf = '';
  };
  for (let i = 0; i < block.length; i++) {
    const j = skip(block, i);
    if (j !== i) {
      if (block[i] !== '/') buf += block.slice(i, j); // keep strings, drop comments
      i = j - 1;
      continue;
    }
    const c = block[i] as string;
    if (c === '(' || c === '[' || c === '{') depth++;
    else if (c === ')' || c === ']' || c === '}') depth--;
    if (c === ';' && depth === 0) flush();
    else buf += c;
  }
  flush();
  return out;
}

const ENTRY = '@brishstack/css';

function isEntry(params: string): boolean {
  let p = params.trim();
  if (p.toLowerCase().startsWith('url(') && p.endsWith(')')) p = p.slice(4, -1).trim();
  if ((p[0] === '"' || p[0] === "'") && p.at(-1) === p[0]) p = p.slice(1, -1);
  return p === ENTRY;
}

/** Removes every `@theme` block nested in `css`, with a warning for each. */
function dropNestedTheme(css: string, warnings: string[]): string {
  let out = '';
  let at = 0;
  for (const s of scan(css)) {
    if (s.block === null) continue;
    if (/^@theme\b/i.test(s.prelude)) {
      warnings.push('@theme must be at the top level');
      out += css.slice(at, s.start);
      at = s.end;
      continue;
    }
    const inner = dropNestedTheme(s.block, warnings);
    if (inner === s.block) continue;
    out += css.slice(at, s.open) + inner;
    at = s.open + s.block.length;
  }
  return out + css.slice(at);
}

/** Reads `@import "@brishstack/css"` and `@theme { … }`; every other statement is kept as written. */
export function readConfig(css: string): Config {
  const config: Config = { imported: false, theme: [], hoisted: [], rest: [], warnings: [] };
  let themed = false;
  for (const s of scan(css)) {
    const name = /^@[\w-]+/.exec(s.prelude)?.[0].toLowerCase();
    if (name === '@import' && s.block === null && isEntry(s.prelude.slice(7))) config.imported = true;
    else if (name === '@theme' && s.block !== null) {
      themed = true;
      // shortcut: plain `--name: value` entries only; Tailwind's @theme options and @keyframes are milestone 2.
      for (const [k, v] of declarations(s.block)) {
        if (k.startsWith('--') && !v.includes('{')) config.theme.push([k, v]);
      }
    } else if ((name === '@import' || name === '@charset') && s.block === null) config.hoisted.push(s.text);
    else config.rest.push(s.block === null ? s.text : dropNestedTheme(s.text, config.warnings));
  }
  if (themed && !config.imported) config.warnings.push('@theme needs @import "@brishstack/css"');
  return config;
}
