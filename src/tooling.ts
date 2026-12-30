import { compile, suggest } from './compile.js';
import { builtinComponent, componentNames } from './components.js';
import { readConfig, scan } from './config.js';
import { createEngine } from './engine.js';
import { parseClass } from './parse.js';
import { classesIn } from './scan.js';
import { defaultTheme } from './theme/defaults.js';
import { Theme } from './theme/theme.js';
import { createRegistry } from './utilities/index.js';
import { createVariants, type Rule } from './variants.js';

const BASE_CSS = '@import "@brishstack/css";';
/** The statements of a stylesheet that say which classes there are. The rest would only be compiled again and again. */
const SAYS_CLASSES = /^@(?:import|prefix|theme|components?|utilit(?:y|ies)|variants?|custom-variant)\b/i;
/** A plain colour. An editor writes it into a page of its own, so nothing may stand in it that ends the value or loads a file. */
const COLOR =
  /^(?:#[\da-f]{3,8}|[a-z]+|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|light-dark)\((?:(?!url|image|src)[\w\s.,%#/()+*-])*\))$/i;
const PROBE: Rule = { selector: '.x', atRules: [], declarations: [], layer: 'utilities', order: [] };

const registry = createRegistry();
const isRoot = (root: string) => registry.isRoot(root);
let allKnown: CompletionItem[] | null = null;

function knownEntries(): CompletionItem[] {
  allKnown ??= [
    ...registry.list().map((label) => ({ label, kind: 'utility' as const })),
    ...componentNames().map((label) => ({ label, kind: 'component' as const })),
  ];
  return allKnown;
}

export interface CompletionItem {
  label: string;
  kind: 'utility' | 'component';
}

export interface HoverInfo {
  className: string;
  kind: 'utility' | 'component';
  css: string;
}

export interface Diagnostic {
  className: string;
  start: number;
  end: number;
  message: string;
  /** The class that was probably meant. */
  suggestion?: string;
}

/** A colour as CSS, with the variables in it filled in, and how much of it is seen: 0.5 for `/50`. */
export interface ClassColor {
  value: string;
  alpha: number;
}

export interface ProjectCompletion {
  label: string;
  /** A variant's label ends with `:`, as a class follows it. */
  kind: 'utility' | 'component' | 'variant';
  color?: ClassColor;
}

export interface Tooling {
  /** The classes and variants that can stand where `typed` is, also after variants: `md:hover:bg-br`. */
  complete(typed?: string, limit?: number): ProjectCompletion[];
  /** The CSS of a class, or `null` for one that is not ours or the project's. */
  hover(className: string): HoverInfo | null;
  /** The colour that a class sets, or `null`. */
  color(className: string): ClassColor | null;
  /** The unknown classes in `class="..."` and `className="..."`. Those with a rule in the stylesheet are known. */
  diagnose(text: string): Diagnostic[];
  /** Sorts a class list as `sortClasses` does. */
  sort(classes: string): string;
}

/** What stands before the last `:` outside brackets, with it. */
function headOf(typed: string): string {
  let depth = 0;
  let end = 0;
  for (let i = 0; i < typed.length; i++) {
    const c = typed[i];
    if (c === '[' || c === '(') depth++;
    else if (c === ']' || c === ')') depth--;
    else if (c === ':' && depth === 0) end = i + 1;
  }
  return typed.slice(0, end);
}

/**
 * Editor help that knows the stylesheet of a project: its theme, classes, variants and prefix. Give it the CSS with
 * its imports filled in, and make a new one when it changes. Lists are made when they are first needed.
 */
export function createTooling(css: string = BASE_CSS): Tooling {
  const config = readConfig(css);
  const lean = scan(css)
    .filter(({ prelude }) => SAYS_CLASSES.test(prelude))
    .map(({ text }) => text)
    .join('\n');
  const engine = createEngine(lean);
  const theme = new Theme(defaultTheme).extend(config.theme);
  const variants = createVariants();
  for (const [name, selector] of config.variants) variants.addCustom(name, selector);
  const utilities = new Set(config.utilities.map(([name]) => name));
  const components = new Set(config.components.map(([name]) => name));
  const prefix = config.prefix ? `${config.prefix}:` : '';
  let entries: Map<string, ProjectCompletion> | null = null;
  let styled: Set<string> | null = null;
  const nearest = new Map<string, string | null>();

  /** Whether these variants can stand together. */
  const fits = (head: string) => {
    let rule: Rule | null = PROBE;
    const names = parseClass(`${head}flex`, isRoot)?.variants;
    for (const name of names ?? []) rule = rule && variants.apply(name, rule, theme);
    return !!names && !!rule;
  };

  const themeColor = (name: string): string | null => {
    let value = theme.get(name);
    // Bounded, as a variable may name itself.
    for (let i = 0; value?.includes('var(') && value.length < 1000 && i < 8; i++)
      value = value.replace(/var\(\s*(--[\w-]+)\s*\)/g, (all, inner) => theme.get(inner) ?? all);
    return value && COLOR.test(value) ? value : null;
  };

  /** The classes that the values of the theme give: a root that takes an invented value of a kind takes all of them. */
  function* themed(): Generator<ProjectCompletion> {
    const gives = (name: string, values: Theme) => {
      const c = parseClass(name, isRoot);
      return !!c && !!registry.compile(c, values);
    };
    const picky = registry.roots().filter((root) => !gives(`${root}-zq`, theme));
    const kinds = new Map<string, string[]>();
    const rootsOf = (kind: string) => {
      let roots = kinds.get(kind);
      if (!roots) {
        const probe = new Theme([[`${kind}-zq`, '1px']]);
        roots = picky.filter((root) => gives(`${root}-zq`, probe));
        kinds.set(kind, roots);
      }
      return roots;
    };
    for (const name of new Set([...config.theme.map(([key]) => key), ...defaultTheme.keys()])) {
      if (name.includes('--', 2)) continue;
      const value = name.startsWith('--color-') ? themeColor(name) : null;
      const color = value ? { color: { value, alpha: 1 } } : {};
      // `--font-weight-bold` may be `weight-bold` of `--font`, or `bold` of `--font-weight`. A colour is only a colour.
      const last = name.startsWith('--color-') ? 7 : name.length;
      for (let i = name.indexOf('-', 3); i > 0 && i <= last; i = name.indexOf('-', i + 1))
        for (const root of rootsOf(name.slice(0, i))) {
          const label = `${root}${name.slice(i)}`;
          if (gives(label, theme)) yield { label, kind: 'utility', ...color };
        }
    }
  }

  const known = () => {
    if (!entries) {
      entries = new Map();
      const add = (item: ProjectCompletion) => {
        if (!entries?.has(item.label)) entries?.set(item.label, item);
      };
      for (const label of components) add({ label, kind: 'component' });
      for (const label of utilities) add({ label, kind: 'utility' });
      for (const item of themed()) add(item);
      for (const item of knownEntries()) add(item);
    }
    return entries;
  };

  return {
    complete(typed = '', limit = 50) {
      if (!config.imported) return [];
      let rest = typed;
      if (prefix) {
        if (typed.startsWith(prefix)) rest = typed.slice(prefix.length);
        else if (prefix.startsWith(typed)) rest = '';
        else return [];
      }
      const head = headOf(rest);
      if (head && !fits(head)) return [];
      const start = rest.slice(head.length);
      const out: ProjectCompletion[] = [];
      for (const item of known().values()) {
        if (out.length >= limit) return out;
        // A component takes no variants.
        if (item.label.startsWith(start) && !(head && item.kind === 'component'))
          out.push(prefix || head ? { ...item, label: `${prefix}${head}${item.label}` } : item);
      }
      for (const name of variants.list()) {
        if (out.length >= limit) break;
        if (name.startsWith(start) && fits(`${head}${name}:`))
          out.push({ label: `${prefix}${head}${name}:`, kind: 'variant' });
      }
      return out;
    },

    hover(className) {
      const name = className.trim();
      if (!name) return null;
      const { css: out, classes } = engine.build([name]);
      if (!classes.includes(name)) return null;
      const body = name.slice(prefix.length);
      const kind = components.has(body) || (!utilities.has(body) && builtinComponent(body)) ? 'component' : 'utility';
      const layer = kind === 'component' ? '@layer bs.components' : '@layer bs.utilities';
      return { className: name, kind, css: out.slice(out.indexOf(layer)).trim() };
    },

    color(className) {
      if (!config.imported || !className.startsWith(prefix)) return null;
      const c = parseClass(className.slice(prefix.length), (root) => utilities.has(root) || isRoot(root));
      if (!c?.value || utilities.has(c.root)) return null;
      const decls = registry.compile(c, theme);
      if (!decls) return null;
      const name = `--color-${c.value.value}`;
      const value =
        c.value.kind === 'arbitrary'
          ? COLOR.exec(c.value.value)?.[0]
          : decls.some(([, v]) => v.includes(`var(${name})`)) && themeColor(name);
      if (!value) return null;
      const amount = c.modifier?.value;
      const alpha =
        amount === undefined
          ? 1
          : Number.parseFloat(amount) / (c.modifier?.kind === 'named' || amount.endsWith('%') ? 100 : 1);
      return Number.isNaN(alpha) ? null : { value, alpha };
    },

    diagnose(text) {
      const found = classesIn(text);
      const { classes, warnings } = engine.build(found.map(({ name }) => name));
      const right = new Set(classes);
      const messages = new Map(
        warnings.map((message) => [/^Unknown class "(.*?)"(?: \(|$)/.exec(message)?.[1], message]),
      );
      styled ??= new Set(
        [...css.matchAll(/\.((?:\\.|[\w-])+)/g)].map(([, name]) => (name as string).replace(/\\/g, '')),
      );
      return found.flatMap(({ name, start }) => {
        let message = messages.get(name);
        if (right.has(name) || !message || styled?.has(name)) return [];
        let suggestion = /\(did you mean "(.*)"\?\)$/.exec(message)?.[1];
        const head = headOf(name);
        const last = name.slice(head.length);
        // The engine compares with our names only, not with those of the project.
        if (!suggestion && message.endsWith('"') && !known().has(last)) {
          let near = nearest.get(last);
          if (near === undefined) nearest.set(last, (near = suggest(last, known().keys())));
          if (near) {
            suggestion = `${head}${near}`;
            message += ` (did you mean "${suggestion}"?)`;
          }
        }
        return [{ className: name, start, end: start + name.length, message, ...(suggestion && { suggestion }) }];
      });
    },

    sort(input) {
      const tokens = input.trim().split(/\s+/);
      if (tokens.length <= 1) return tokens[0] ?? '';
      const order = new Map(compile(lean, { candidates: tokens }).classes.map((name, i) => [name, i]));
      const ours = tokens.filter((token) => order.has(token));
      ours.sort((a, b) => (order.get(a) as number) - (order.get(b) as number));
      return [...tokens.filter((token) => !order.has(token)), ...ours].join(' ');
    },
  };
}

const standard = createTooling();

/**
 * Sorts a whitespace-separated class list in the engine's deterministic cascade order:
 * unknown custom classes first (original order), then component classes, then utilities
 * ordered by layer, property order, and variant weight.
 */
export function sortClasses(input: string): string {
  return standard.sort(input);
}

/** Returns utility and component completions matching `prefix` from the registry. */
export function getCompletions(prefix = '', limit = 50): CompletionItem[] {
  const out: CompletionItem[] = [];
  for (const entry of knownEntries()) {
    if (prefix && !entry.label.startsWith(prefix)) continue;
    out.push({ ...entry });
    if (out.length >= limit) break;
  }
  return out;
}

/** Returns compiled CSS preview info for a utility or component class, or `null` if unknown. */
export function getHover(className: string): HoverInfo | null {
  return standard.hover(className);
}

/** Scans HTML/JSX `class`/`className` attributes and reports unknown classes with suggestions. */
export function getDiagnostics(text: string): Diagnostic[] {
  return standard.diagnose(text);
}
