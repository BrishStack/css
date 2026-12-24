import { builtinComponent } from './components.js';
import { type Candidate, parseClass } from './parse.js';
import { defaultTheme } from './theme/defaults.js';
import { tailwindColors } from './theme/tailwind-colors.js';
import { Theme } from './theme/theme.js';
import { createRegistry } from './utilities/index.js';

export type ClassValue = string | number | boolean | null | undefined | ClassDictionary | ClassValue[];
export interface ClassDictionary {
  [id: string]: unknown;
}

const registry = createRegistry();
// Tailwind's colours too: bx() cannot see whether the stylesheet imports their preset.
const theme = new Theme(defaultTheme).extend(tailwindColors);
const isRoot = (root: string) => registry.isRoot(root);

/**
 * The properties of a class whose value is not in the default theme, such as `bg-brand` with an app's
 * own `--color-brand`. bx() cannot see the stylesheet, so it takes the first kind of value that fits.
 */
function appThemeProperties(c: Candidate): string[] | null {
  if (c.value?.kind !== 'named' || c.value.fraction) return null;
  for (const ns of ['--radius', '--shadow', '--color', '--font']) {
    const props = registry.properties(c, new Theme([[`${ns}-${c.value.value}`, 'red']]));
    if (props.length > 0) return props;
  }
  return null;
}

/** Shorthand → longhand CSS properties so `px-2 p-4` drops `px-2` while `p-4 px-2` keeps both. */
const EXPANSIONS: Record<string, string[]> = {
  padding: [
    'padding-top',
    'padding-right',
    'padding-bottom',
    'padding-left',
    'padding-inline',
    'padding-inline-start',
    'padding-inline-end',
    'padding-block',
    'padding-block-start',
    'padding-block-end',
  ],
  'padding-inline': ['padding-inline-start', 'padding-inline-end', 'padding-left', 'padding-right'],
  'padding-block': ['padding-block-start', 'padding-block-end', 'padding-top', 'padding-bottom'],
  margin: [
    'margin-top',
    'margin-right',
    'margin-bottom',
    'margin-left',
    'margin-inline',
    'margin-inline-start',
    'margin-inline-end',
    'margin-block',
    'margin-block-start',
    'margin-block-end',
  ],
  'margin-inline': ['margin-inline-start', 'margin-inline-end', 'margin-left', 'margin-right'],
  'margin-block': ['margin-block-start', 'margin-block-end', 'margin-top', 'margin-bottom'],
  'scroll-margin': [
    'scroll-margin-top',
    'scroll-margin-right',
    'scroll-margin-bottom',
    'scroll-margin-left',
    'scroll-margin-inline',
    'scroll-margin-inline-start',
    'scroll-margin-inline-end',
    'scroll-margin-block',
    'scroll-margin-block-start',
    'scroll-margin-block-end',
  ],
  'scroll-margin-inline': ['scroll-margin-inline-start', 'scroll-margin-inline-end'],
  'scroll-margin-block': ['scroll-margin-block-start', 'scroll-margin-block-end'],
  'scroll-padding': [
    'scroll-padding-top',
    'scroll-padding-right',
    'scroll-padding-bottom',
    'scroll-padding-left',
    'scroll-padding-inline',
    'scroll-padding-inline-start',
    'scroll-padding-inline-end',
    'scroll-padding-block',
    'scroll-padding-block-start',
    'scroll-padding-block-end',
  ],
  'scroll-padding-inline': ['scroll-padding-inline-start', 'scroll-padding-inline-end'],
  'scroll-padding-block': ['scroll-padding-block-start', 'scroll-padding-block-end'],
  inset: [
    'top',
    'right',
    'bottom',
    'left',
    'inset-inline',
    'inset-inline-start',
    'inset-inline-end',
    'inset-block',
    'inset-block-start',
    'inset-block-end',
  ],
  'inset-inline': ['inset-inline-start', 'inset-inline-end', 'left', 'right'],
  'inset-block': ['inset-block-start', 'inset-block-end', 'top', 'bottom'],
  'border-width': [
    'border-top-width',
    'border-right-width',
    'border-bottom-width',
    'border-left-width',
    'border-inline-width',
    'border-inline-start-width',
    'border-inline-end-width',
    'border-block-width',
    'border-block-start-width',
    'border-block-end-width',
  ],
  'border-inline-width': ['border-inline-start-width', 'border-inline-end-width'],
  'border-block-width': ['border-block-start-width', 'border-block-end-width'],
  'border-color': [
    'border-top-color',
    'border-right-color',
    'border-bottom-color',
    'border-left-color',
    'border-inline-color',
    'border-inline-start-color',
    'border-inline-end-color',
    'border-block-color',
    'border-block-start-color',
    'border-block-end-color',
  ],
  'border-style': ['border-top-style', 'border-right-style', 'border-bottom-style', 'border-left-style'],
  'border-radius': [
    'border-top-left-radius',
    'border-top-right-radius',
    'border-bottom-right-radius',
    'border-bottom-left-radius',
    'border-start-start-radius',
    'border-start-end-radius',
    'border-end-start-radius',
    'border-end-end-radius',
  ],
  gap: ['row-gap', 'column-gap'],
  overflow: ['overflow-x', 'overflow-y'],
  'overscroll-behavior': ['overscroll-behavior-x', 'overscroll-behavior-y'],
  'place-items': ['align-items', 'justify-items'],
  'place-content': ['align-content', 'justify-content'],
  'place-self': ['align-self', 'justify-self'],
  'grid-column': ['grid-column-start', 'grid-column-end'],
  'grid-row': ['grid-row-start', 'grid-row-end'],
};

interface TokenMeta {
  kind: 'utility' | 'component' | 'unknown';
  variantKey: string;
  important: boolean;
  /** CSS properties set by a utility (or component group key). */
  props: string[];
}

const MAX_CACHE = 4096;
const cache = new Map<string, TokenMeta>();

function analyze(token: string): TokenMeta {
  const cached = cache.get(token);
  if (cached) return cached;

  let meta: TokenMeta;
  const cmp = builtinComponent(token);
  if (cmp) {
    meta = { kind: 'component', variantKey: '', important: false, props: cmp.group ? [cmp.group] : [] };
  } else {
    const c = parseClass(token, isRoot);
    let props = c ? registry.properties(c, theme) : null;
    if (c && !props?.length) props = appThemeProperties(c);
    if (c && props && props.length > 0) {
      const variantKey = c.variants.length > 1 ? [...c.variants].sort().join(':') : (c.variants[0] ?? '');
      // Deduplicate and drop internal sort markers; when standard CSS properties exist, drop helper --bs-* vars
      // so `leading-tight text-sm` resolves on `line-height` and `bg-linear-to-r bg-none` resolves on `background-image`.
      const noSort = props.filter((p) => !p.startsWith('--bs-sort'));
      const standard = noSort.filter((p) => !p.startsWith('--bs-'));
      const clean = [...new Set(standard.length > 0 ? standard : noSort)];
      meta = { kind: 'utility', variantKey, important: c.important, props: clean };
    } else {
      meta = { kind: 'unknown', variantKey: '', important: false, props: [] };
    }
  }

  if (cache.size >= MAX_CACHE) cache.clear();
  cache.set(token, meta);
  return meta;
}

function flatten(input: ClassValue, out: string[]): void {
  if (!input) return;
  if (typeof input === 'string' || typeof input === 'number') {
    const s = String(input).trim();
    if (!s) return;
    for (const part of s.split(/\s+/)) if (part) out.push(part);
    return;
  }
  if (Array.isArray(input)) {
    for (const item of input) flatten(item, out);
    return;
  }
  if (typeof input === 'object') {
    for (const [k, v] of Object.entries(input)) {
      if (v) flatten(k, out);
    }
  }
}

function mark(set: Set<string>, prefix: string, prop: string): void {
  set.add(prefix + prop);
  const expanded = EXPANSIONS[prop];
  if (expanded) for (const sub of expanded) set.add(prefix + sub);
}

/**
 * Joins strings, arrays and objects into a class string and resolves utility and component conflicts
 * using the same registry that generates CSS.
 *
 * ```ts
 * bx('p-2 px-4', 'p-6')                          // 'p-6'
 * bx('btn btn-sm', 'btn-lg', { 'px-8': isWide }) // 'btn btn-lg px-8'
 * ```
 */
export function bx(...inputs: ClassValue[]): string {
  const tokens: string[] = [];
  for (const input of inputs) flatten(input, tokens);
  if (tokens.length <= 1) return tokens[0] ?? '';

  // Scan right-to-left so later classes win.
  const normalCovered = new Set<string>();
  const importantCovered = new Set<string>();
  const componentCovered = new Set<string>();
  const kept: string[] = [];

  for (let i = tokens.length - 1; i >= 0; i--) {
    const token = tokens[i] as string;
    const meta = analyze(token);

    if (meta.kind === 'unknown') {
      kept.push(token);
      continue;
    }

    if (meta.kind === 'component') {
      const group = meta.props[0];
      if (!group) {
        kept.push(token);
        continue;
      }
      if (componentCovered.has(group)) continue;
      componentCovered.add(group);
      kept.push(token);
      continue;
    }

    // Utility: `!important` overrides both normal and important; normal only overrides normal.
    const prefix = `${meta.variantKey}\0`;
    let hasUncovered = false;
    for (const prop of meta.props) {
      const key = prefix + prop;
      if (meta.important) {
        if (!importantCovered.has(key)) hasUncovered = true;
      } else {
        if (!normalCovered.has(key) && !importantCovered.has(key)) hasUncovered = true;
      }
    }
    if (!hasUncovered) continue;

    for (const prop of meta.props) {
      if (meta.important) mark(importantCovered, prefix, prop);
      else mark(normalCovered, prefix, prop);
    }
    kept.push(token);
  }

  kept.reverse();
  return kept.join(' ');
}

export type VariantConfig = Record<string, Record<string, ClassValue>>;
export type VariantSelection<V extends VariantConfig> = {
  [K in keyof V]?: keyof V[K] | null | undefined;
};
export type CompoundVariant<V extends VariantConfig> = {
  [K in keyof V]?: keyof V[K] | Array<keyof V[K]>;
} & {
  class?: ClassValue;
  className?: ClassValue;
};

export interface VariantsOptions<V extends VariantConfig = VariantConfig> {
  base?: ClassValue;
  variants?: V;
  compoundVariants?: CompoundVariant<V>[];
  defaultVariants?: VariantSelection<V>;
}

export type VariantProps<V extends VariantConfig> = VariantSelection<V> & {
  class?: ClassValue;
  className?: ClassValue;
};

/**
 * Defines a typed variant composer (like `cva`), merged with `bx()`.
 *
 * ```ts
 * const button = variants({
 *   base: 'btn',
 *   variants: {
 *     intent: { primary: 'btn-primary', ghost: 'btn-ghost' },
 *     size: { sm: 'btn-sm', lg: 'btn-lg' },
 *   },
 *   defaultVariants: { intent: 'primary' },
 * });
 * button({ size: 'lg', class: 'px-8' }); // 'btn btn-primary btn-lg px-8'
 * ```
 */
export function variants<V extends VariantConfig = Record<string, never>>(
  options: VariantsOptions<V>,
): (props?: VariantProps<V>) => string {
  const { base, variants: defs, compoundVariants, defaultVariants } = options;

  return (props?: VariantProps<V>) => {
    const parts: ClassValue[] = [base];
    const resolved: Record<string, unknown> = { ...defaultVariants };
    if (props) {
      for (const [k, v] of Object.entries(props)) {
        if (k === 'class' || k === 'className' || v === undefined) continue;
        resolved[k] = v;
      }
    }

    if (defs) {
      for (const [key, map] of Object.entries(defs)) {
        const selected = resolved[key];
        if (selected !== null && selected !== undefined) {
          const val = map[String(selected)];
          if (val) parts.push(val);
        }
      }
    }

    if (compoundVariants) {
      for (const compound of compoundVariants) {
        let match = true;
        for (const [key, expected] of Object.entries(compound)) {
          if (key === 'class' || key === 'className') continue;
          const actual = resolved[key];
          if (Array.isArray(expected) ? !expected.includes(actual as never) : actual !== expected) {
            match = false;
            break;
          }
        }
        if (match) parts.push(compound.class, compound.className);
      }
    }

    if (props) parts.push(props.class, props.className);
    return bx(...parts);
  };
}
