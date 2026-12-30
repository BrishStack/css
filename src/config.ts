import { tailwindColors } from './theme/tailwind-colors.js';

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

export interface ComponentRuleInput {
  suffix: string;
  declarations: [string, string][];
}

export interface Config {
  imported: boolean;
  prefix: string | null;
  sources: string[];
  theme: [string, string][];
  themeScopes: [selector: string, decls: [string, string][]][];
  base: string[];
  utilities: [string, [string, string][]][];
  components: [string, ComponentRuleInput[]][];
  variants: [string, string][];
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

export const ENTRY = '@brishstack/css';
/** Built in, because the engine cannot read files. Named by its published path. */
export const TAILWIND_COLORS = '@brishstack/css/presets/tailwind-colors.css';
const CUSTOM_NAME = /^[a-z][a-z0-9-]*$/;
const PREFIX_NAME = /^[a-z][a-z0-9]*$/;

export function parseImport(params: string): { path: string; prefix: string | null } {
  let p = params.trim();
  let prefix: string | null = null;
  const pm = /\bprefix\(([^()]+)\)\s*$/.exec(p);
  if (pm) {
    const candidate = (pm[1] as string).trim();
    if (PREFIX_NAME.test(candidate)) prefix = candidate;
    p = p.slice(0, pm.index).trim();
  }
  if (p.toLowerCase().startsWith('url(') && p.endsWith(')')) p = p.slice(4, -1).trim();
  if ((p[0] === '"' || p[0] === "'") && p.at(-1) === p[0]) p = p.slice(1, -1);
  return { path: p, prefix };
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

function parseComponentRules(block: string): ComponentRuleInput[] {
  const baseDecls: [string, string][] = [];
  const rules: ComponentRuleInput[] = [];
  for (const s of scan(block)) {
    if (s.block === null) {
      baseDecls.push(...declarations(s.text));
    } else if (s.prelude.startsWith('&')) {
      rules.push({ suffix: s.prelude.slice(1).trim(), declarations: declarations(s.block) });
    }
  }
  return baseDecls.length > 0 ? [{ suffix: '', declarations: baseDecls }, ...rules] : rules;
}

/** Reads `@import "@brishstack/css"`, `@theme`, `@utility`, `@component`, `@custom-variant`, `@variant`, `@source`, and `@prefix`. */
export function readConfig(css: string): Config {
  const config: Config = {
    imported: false,
    prefix: null,
    sources: [],
    theme: [],
    themeScopes: [],
    base: [],
    utilities: [],
    components: [],
    variants: [],
    hoisted: [],
    rest: [],
    warnings: [],
  };
  let themed = false;
  let tailwind: string | null = null;
  for (const s of scan(css)) {
    const name = /^@[\w-]+/.exec(s.prelude)?.[0].toLowerCase();
    if (name === '@import' && s.block === null) {
      const { path, prefix } = parseImport(s.prelude.slice(7));
      if (path === ENTRY) {
        config.imported = true;
        if (prefix) config.prefix = prefix;
      } else {
        if (path === TAILWIND_COLORS) tailwind = s.text;
        config.hoisted.push(s.text);
      }
    } else if (name === '@prefix' && s.block === null) {
      const raw = s.prelude.slice(7).trim();
      const p = (raw[0] === '"' || raw[0] === "'") && raw.at(-1) === raw[0] ? raw.slice(1, -1) : raw;
      if (PREFIX_NAME.test(p)) config.prefix = p;
      else config.warnings.push(`Invalid @prefix "${p}"`);
    } else if (name === '@source' && s.block === null) {
      const raw = s.prelude.slice(7).trim();
      const unquoted = (raw[0] === '"' || raw[0] === "'") && raw.at(-1) === raw[0] ? raw.slice(1, -1) : raw;
      if (unquoted) config.sources.push(unquoted);
      else config.warnings.push('Invalid @source path');
    } else if (name === '@base' && s.block !== null) {
      config.base.push(s.block);
    } else if (name === '@components' && s.block !== null) {
      for (const child of scan(s.block)) {
        const cmp = child.block !== null && child.prelude.startsWith('.') ? child.prelude.slice(1).trim() : '';
        if (CUSTOM_NAME.test(cmp)) config.components.push([cmp, parseComponentRules(child.block!)]);
        else config.warnings.push(`Invalid @components rule "${child.prelude}"`);
      }
    } else if (name === '@utilities' && s.block !== null) {
      for (const child of scan(s.block)) {
        const u = child.block !== null && child.prelude.startsWith('.') ? child.prelude.slice(1).trim() : '';
        if (CUSTOM_NAME.test(u)) config.utilities.push([u, declarations(child.block!)]);
        else config.warnings.push(`Invalid @utilities rule "${child.prelude}"`);
      }
    } else if (name === '@variants' && s.block !== null) {
      for (const child of scan(s.block)) {
        const m = child.block === null ? /^(\S+)\s*\((.+)\)$/.exec(child.prelude) : null;
        if (m && CUSTOM_NAME.test(m[1] as string)) config.variants.push([m[1] as string, (m[2] as string).trim()]);
        else config.warnings.push(`Invalid @variants rule "${child.prelude}"`);
      }
    } else if (name === '@utility' && s.block !== null) {
      const u = s.prelude.slice(8).trim();
      if (CUSTOM_NAME.test(u)) config.utilities.push([u, declarations(s.block)]);
      else config.warnings.push(`Invalid @utility "${u}"`);
    } else if (name === '@component' && s.block !== null) {
      const cmp = s.prelude.slice(10).trim();
      if (CUSTOM_NAME.test(cmp)) config.components.push([cmp, parseComponentRules(s.block)]);
      else config.warnings.push(`Invalid @component "${cmp}"`);
    } else if ((name === '@custom-variant' || name === '@variant') && s.block === null) {
      const m = /^(\S+)\s*\((.+)\)$/.exec(s.prelude.slice(name.length).trim());
      if (m && CUSTOM_NAME.test(m[1] as string)) config.variants.push([m[1] as string, (m[2] as string).trim()]);
      else config.warnings.push(`Invalid ${name} "${s.prelude}"`);
    } else if (name === '@theme' && s.block !== null) {
      const scope = s.prelude.slice(6).trim();
      const vars = declarations(s.block).filter(([k, v]) => k.startsWith('--') && !v.includes('{'));
      if (!scope) {
        themed = true;
        // plain `--name: value` entries only
        config.theme.push(...vars);
      } else if (vars.length > 0) {
        const selector = /^[a-z][a-z0-9-]*$/i.test(scope) ? `.${scope}` : scope;
        config.themeScopes.push([selector, vars]);
      }
    } else if (name === '@charset' && s.block === null) config.hoisted.push(s.text);
    else config.rest.push(s.block === null ? s.text : dropNestedTheme(s.text, config.warnings));
  }
  if (tailwind !== null && config.imported) {
    config.hoisted = config.hoisted.filter((text) => text !== tailwind);
    config.theme.unshift(...tailwindColors.map(([k, v]): [string, string] => [k, v])); // first, so @theme wins
  }
  if (themed && !config.imported) config.warnings.push('@theme needs @import "@brishstack/css"');
  return config;
}
