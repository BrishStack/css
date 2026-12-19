import { validArbitrary } from './parse.js';
import type { Declaration } from './registry.js';
import type { Theme } from './theme/theme.js';

export interface Rule {
  selector: string;
  /** Wrappers, outermost first. */
  atRules: string[];
  declarations: Declaration[];
  layer: 'utilities';
  /** Each applied variant's order(name), in application order. */
  order: number[];
  /** Keys of AT_PROPERTIES this rule needs registered. */
  atProperties?: string[];
  /** The part of `selector` after the class and the variants' selectors: a pseudo-element, or the children's. */
  suffix?: string;
  /** Declarations in copies of the rule, each inside one more at-rule, written right after the rule in order. */
  nested?: { atRule: string; declarations: Declaration[] }[];
}

const SAFE_IDENT = /^[a-zA-Z0-9_-]+$/;
const SAFE_NTH = /^(?:odd|even|\d+)$/;
const SAFE_LENGTH = /^(?:\d+(?:\.\d+)?(?:px|rem|em|vw|vh|vmin|vmax|ch|ex|cqw|cqh|%)|calc\([^;{}<>]+\))$/i;

const ELEMENTS: Record<string, string> = {
  'first-letter': '::first-letter',
  'first-line': '::first-line',
  marker: '::marker',
  selection: '::selection',
  file: '::file-selector-button',
  placeholder: '::placeholder',
  backdrop: '::backdrop',
  'details-content': '::details-content',
  before: '::before',
  after: '::after',
};

const PSEUDO: Record<string, string> = {
  first: ':first-child',
  last: ':last-child',
  only: ':only-child',
  odd: ':nth-child(odd)',
  even: ':nth-child(even)',
  'first-of-type': ':first-of-type',
  'last-of-type': ':last-of-type',
  'only-of-type': ':only-of-type',
  visited: ':visited',
  target: ':target',
  open: ':is([open], :popover-open, :open)',
  default: ':default',
  checked: ':checked',
  indeterminate: ':indeterminate',
  'placeholder-shown': ':placeholder-shown',
  autofill: ':autofill',
  optional: ':optional',
  required: ':required',
  valid: ':valid',
  invalid: ':invalid',
  'user-valid': ':user-valid',
  'user-invalid': ':user-invalid',
  'in-range': ':in-range',
  'out-of-range': ':out-of-range',
  'read-only': ':read-only',
  empty: ':empty',
  'focus-within': ':focus-within',
  hover: ':hover',
  focus: ':focus',
  'focus-visible': ':focus-visible',
  active: ':active',
  enabled: ':enabled',
  disabled: ':disabled',
  inert: ':is([inert], [inert] *)',
};

const MEDIA: Record<string, string> = {
  'motion-safe': '@media (prefers-reduced-motion: no-preference)',
  'motion-reduce': '@media (prefers-reduced-motion: reduce)',
  'contrast-more': '@media (prefers-contrast: more)',
  'contrast-less': '@media (prefers-contrast: less)',
  portrait: '@media (orientation: portrait)',
  landscape: '@media (orientation: landscape)',
  dark: '@media (prefers-color-scheme: dark)',
  starting: '@starting-style',
  print: '@media print',
  'forced-colors': '@media (forced-colors: active)',
  'inverted-colors': '@media (inverted-colors: inverted)',
  'pointer-none': '@media (pointer: none)',
  'pointer-coarse': '@media (pointer: coarse)',
  'pointer-fine': '@media (pointer: fine)',
  'any-pointer-none': '@media (any-pointer: none)',
  'any-pointer-coarse': '@media (any-pointer: coarse)',
  'any-pointer-fine': '@media (any-pointer: fine)',
  noscript: '@media (scripting: none)',
};

const NTH_PREFIX: [string, string][] = [
  ['nth-last-of-type-', 'nth-last-of-type'],
  ['nth-of-type-', 'nth-of-type'],
  ['nth-last-', 'nth-last-child'],
  ['nth-', 'nth-child'],
];

const SCREENS = ['sm', 'md', 'lg', 'xl', '2xl'];

// Tailwind's sort order across all 88 variants.
const ORDER = [
  '*',
  '**',
  'not',
  'group',
  'peer',
  ...Object.keys(ELEMENTS),
  ...Object.keys(PSEUDO),
  'in',
  'has',
  'aria',
  'data',
  'nth',
  'nth-last',
  'nth-of-type',
  'nth-last-of-type',
  'supports',
  'motion-safe',
  'motion-reduce',
  'contrast-more',
  'contrast-less',
  'max',
  ...SCREENS.map((s) => `max-${s}`).reverse(),
  ...SCREENS,
  'min',
  '@max',
  '@',
  '@min',
  'portrait',
  'landscape',
  'ltr',
  'rtl',
  'dark',
  'starting',
  'print',
  'forced-colors',
  'inverted-colors',
  'pointer-none',
  'pointer-coarse',
  'pointer-fine',
  'any-pointer-none',
  'any-pointer-coarse',
  'any-pointer-fine',
  'noscript',
];

const ORDER_INDEX = new Map(ORDER.map((n, i) => [n, i]));

/** Unwrap `[...]` and validate with `validArbitrary`, decoding `_` to spaces outside `url()`. */
function bracket(s: string): string | null {
  if (s.length < 3 || s[0] !== '[' || s.at(-1) !== ']') return null;
  const inner = s.slice(1, -1);
  if (!validArbitrary(inner)) return null;
  return inner.replace(/(url\([^)]*\))|\\_|_/gi, (m, url) => url ?? (m === '_' ? ' ' : '_'));
}

/** Split `variant/name` into `[variant, name]`, validating `name` if present. */
function splitName(s: string): [string, string | null] | null {
  const slash = s.indexOf('/');
  if (slash < 0) return [s, null];
  const name = s.slice(slash + 1);
  return SAFE_IDENT.test(name) ? [s.slice(0, slash), name] : null;
}

/** Format an attribute selector like `aria-checked`, `aria-[sort=ascending]`, `data-[open]`, `data-[state=active]`. */
function attrSelector(attr: 'aria' | 'data', value: string): string | null {
  if (value.startsWith('[')) {
    const inner = bracket(value);
    if (!inner) return null;
    const eq = inner.indexOf('=');
    if (eq < 0) return `[${attr}-${inner}]`;
    const k = inner.slice(0, eq).trim();
    const v = inner.slice(eq + 1).trim();
    if (!SAFE_IDENT.test(k)) return null;
    const quoted = (v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")) ? v : `"${v}"`;
    return `[${attr}-${k}=${quoted}]`;
  }
  if (!SAFE_IDENT.test(value)) return null;
  return attr === 'aria' ? `[aria-${value}="true"]` : `[data-${value}]`;
}

/** The canonical root name for sort-order lookup. */
function rootOf(name: string): string {
  if (ORDER_INDEX.has(name)) return name;
  if (name.startsWith('not-')) return 'not';
  if (name.startsWith('group-')) return 'group';
  if (name.startsWith('peer-')) return 'peer';
  if (name.startsWith('in-')) return 'in';
  if (name.startsWith('has-')) return 'has';
  if (name.startsWith('aria-')) return 'aria';
  if (name.startsWith('data-')) return 'data';
  if (name.startsWith('nth-last-of-type-')) return 'nth-last-of-type';
  if (name.startsWith('nth-of-type-')) return 'nth-of-type';
  if (name.startsWith('nth-last-')) return 'nth-last';
  if (name.startsWith('nth-')) return 'nth';
  if (name.startsWith('supports-')) return 'supports';
  if (name.startsWith('min-')) return 'min';
  if (name.startsWith('max-')) return 'max';
  if (name.startsWith('@min-')) return '@min';
  if (name.startsWith('@max-')) return '@max';
  if (name.startsWith('@')) return '@';
  return name;
}

export class Variants {
  readonly #custom = new Map<string, string>();

  /** Register a `@custom-variant name (selector);` definition. */
  addCustom(name: string, selector: string): boolean {
    if (!SAFE_IDENT.test(name) || !selector.trim()) return false;
    this.#custom.set(name, selector.trim());
    return true;
  }

  has(name: string): boolean {
    if (this.#custom.has(name) || ORDER_INDEX.has(name)) return true;
    if (name.startsWith('[') && name.endsWith(']')) {
      const innerRaw = name.slice(1, -1);
      const atMatch = /^@(media|supports|container)\b(.+)$/i.exec(innerRaw);
      return validArbitrary(atMatch ? (atMatch[2] as string) : innerRaw);
    }
    if (name.startsWith('@')) {
      const split = splitName(name.slice(1));
      if (!split) return false;
      const body = split[0];
      const raw = body.startsWith('max-') || body.startsWith('min-') ? body.slice(4) : body;
      return raw.startsWith('[')
        ? (() => {
            const v = bracket(raw);
            return v !== null && SAFE_LENGTH.test(v);
          })()
        : SAFE_IDENT.test(raw);
    }
    if (name.startsWith('aria-') || name.startsWith('data-')) {
      const attr = name.startsWith('aria-') ? 'aria' : 'data';
      return attrSelector(attr, name.slice(attr.length + 1)) !== null;
    }
    if (name.startsWith('min-[') || name.startsWith('max-[')) {
      const val = bracket(name.slice(4));
      return val !== null && SAFE_LENGTH.test(val);
    }
    if (name.startsWith('supports-')) {
      const body = name.slice('supports-'.length);
      return body.startsWith('[') ? bracket(body) !== null : SAFE_IDENT.test(body);
    }
    for (const [prefix] of NTH_PREFIX) {
      if (name.startsWith(prefix)) {
        const body = name.slice(prefix.length);
        return body.startsWith('[') ? bracket(body) !== null : SAFE_NTH.test(body);
      }
    }
    if (name.startsWith('has-') || name.startsWith('in-')) {
      const body = name.slice(name.startsWith('has-') ? 4 : 3);
      return body.startsWith('[') ? bracket(body) !== null : Object.hasOwn(PSEUDO, body);
    }
    if (name.startsWith('group-') || name.startsWith('peer-')) {
      const split = splitName(name.slice(name.startsWith('group-') ? 6 : 5));
      if (!split) return false;
      const body = split[0];
      return body.startsWith('[')
        ? bracket(body) !== null
        : Object.hasOwn(PSEUDO, body) ||
            (body.startsWith('aria-') && attrSelector('aria', body.slice(5)) !== null) ||
            (body.startsWith('data-') && attrSelector('data', body.slice(5)) !== null);
    }
    if (name.startsWith('not-')) {
      const body = name.slice(4);
      if (body.startsWith('supports-')) {
        const sub = body.slice('supports-'.length);
        return sub.startsWith('[') ? bracket(sub) !== null : SAFE_IDENT.test(sub);
      }
      return body.startsWith('[')
        ? bracket(body) !== null
        : Object.hasOwn(PSEUDO, body) ||
            (body.startsWith('aria-') && attrSelector('aria', body.slice(5)) !== null) ||
            (body.startsWith('data-') && attrSelector('data', body.slice(5)) !== null);
    }
    return false;
  }

  order(name: string): number {
    return ORDER_INDEX.get(rootOf(name)) ?? ORDER.length;
  }

  apply(name: string, rule: Rule, theme: Theme): Rule | null {
    const out: Rule = { ...rule, order: [...rule.order, this.order(name)] };
    const wrap = (at: string) => {
      out.atRules = [at, ...rule.atRules];
      return out;
    };
    const inner = rule.suffix ?? '';
    // Variants apply right to left, so a later one goes before the suffix already added.
    const add = (s: string) => {
      out.selector = rule.selector.slice(0, rule.selector.length - inner.length) + s + inner;
      out.suffix = s + inner;
    };

    // Custom variants registered via @custom-variant
    const custom = this.#custom.get(name);
    if (custom) {
      if (custom.startsWith('@')) return wrap(custom);
      out.selector = custom.includes('&') ? custom.replaceAll('&', rule.selector) : `${rule.selector}${custom}`;
      return out;
    }

    // Direct / descendant children
    if (name === '*') {
      out.selector = `:is(${rule.selector} > *)`;
      return out;
    }
    if (name === '**') {
      out.selector = `:is(${rule.selector} *)`;
      return out;
    }

    // Pseudo-elements
    const element = Object.hasOwn(ELEMENTS, name) ? ELEMENTS[name] : undefined;
    if (element) {
      // A pseudo-element must be last: `.x::before:hover` and `.x::before > *` match nothing.
      if (inner) return null;
      add(element);
      if (name === 'before' || name === 'after') {
        out.declarations = [['content', 'var(--bs-content)'], ...rule.declarations];
        out.atProperties = [...(rule.atProperties ?? []), '--bs-content'];
      }
      return out;
    }

    // Pseudo-classes
    const pseudo = Object.hasOwn(PSEUDO, name) ? PSEUDO[name] : undefined;
    if (pseudo) {
      add(pseudo);
      if (name === 'hover') wrap('@media (hover: hover)');
      return out;
    }

    // Direction
    if (name === 'ltr' || name === 'rtl') {
      add(`:where(:dir(${name}), [dir="${name}"], [dir="${name}"] *)`);
      return out;
    }

    // Media & @starting-style
    const media = Object.hasOwn(MEDIA, name) ? MEDIA[name] : undefined;
    if (media) return wrap(media);

    // Responsive breakpoints: sm..2xl, max-sm..max-2xl, min-[...], max-[...]
    if (name.startsWith('min-[') || name.startsWith('max-[')) {
      const val = bracket(name.slice(4));
      return val && SAFE_LENGTH.test(val)
        ? wrap(`@media (width ${name.startsWith('max-') ? '<' : '>='} ${val})`)
        : null;
    }
    if (SCREENS.includes(name) || (name.startsWith('max-') && SCREENS.includes(name.slice(4)))) {
      const max = name.startsWith('max-');
      // Tailwind inlines the value and does not emit the variable, so it is not marked used.
      const bp = theme.get(`--breakpoint-${max ? name.slice(4) : name}`);
      return bp === undefined ? null : wrap(`@media (width ${max ? '<' : '>='} ${bp})`);
    }

    // Container queries: @sm, @md/sidebar, @min-[400px], @max-lg, @max-[500px]
    if (name.startsWith('@')) {
      const split = splitName(name.slice(1));
      if (!split) return null;
      const [body, container] = split;
      const isMax = body.startsWith('max-');
      const isMin = body.startsWith('min-');
      const raw = isMax || isMin ? body.slice(4) : body;
      const size = raw.startsWith('[') ? bracket(raw) : theme.get(`--container-${raw}`);
      if (!size || (raw.startsWith('[') && !SAFE_LENGTH.test(size))) return null;
      const label = container ? `${container} ` : '';
      return wrap(`@container ${label}(width ${isMax ? '<' : '>='} ${size})`);
    }

    // supports-*
    if (name.startsWith('supports-')) {
      const body = name.slice('supports-'.length);
      if (body.startsWith('[')) {
        const innerVal = bracket(body);
        if (!innerVal) return null;
        return wrap(`@supports (${innerVal})`);
      }
      return SAFE_IDENT.test(body) ? wrap(`@supports (${body}: var(--bs))`) : null;
    }

    // aria-* and data-*
    if (name.startsWith('aria-') || name.startsWith('data-')) {
      const attr = name.startsWith('aria-') ? 'aria' : 'data';
      const sel = attrSelector(attr, name.slice(attr.length + 1));
      if (!sel) return null;
      add(sel);
      return out;
    }

    // nth-*, nth-last-*, nth-of-type-*, nth-last-of-type-*
    for (const [prefix, fn] of NTH_PREFIX) {
      if (name.startsWith(prefix)) {
        const body = name.slice(prefix.length);
        const val = body.startsWith('[') ? bracket(body) : SAFE_NTH.test(body) ? body : null;
        if (!val) return null;
        add(`:${fn}(${val})`);
        return out;
      }
    }

    // has-* and in-*
    if (name.startsWith('has-')) {
      const body = name.slice(4);
      const val = body.startsWith('[') ? bracket(body) : Object.hasOwn(PSEUDO, body) ? PSEUDO[body] : null;
      if (!val) return null;
      add(`:has(${val})`);
      return out;
    }
    if (name.startsWith('in-')) {
      const body = name.slice(3);
      const val = body.startsWith('[') ? bracket(body) : Object.hasOwn(PSEUDO, body) ? PSEUDO[body] : null;
      if (!val) return null;
      out.selector = `:where(${val}) ${rule.selector}`;
      return out;
    }

    // group-* and peer-* (with optional /name)
    if (name.startsWith('group-') || name.startsWith('peer-')) {
      const isGroup = name.startsWith('group-');
      const split = splitName(name.slice(isGroup ? 6 : 5));
      if (!split) return null;
      const [body, label] = split;
      const state = body.startsWith('[')
        ? bracket(body)
        : Object.hasOwn(PSEUDO, body)
          ? PSEUDO[body]
          : body.startsWith('aria-')
            ? attrSelector('aria', body.slice(5))
            : body.startsWith('data-')
              ? attrSelector('data', body.slice(5))
              : null;
      if (!state) return null;
      const target = `:where(.${isGroup ? 'group' : 'peer'}${label ? `\\/${label}` : ''})${state}`;
      out.selector = `:is(${target} ${isGroup ? '' : '~ '}${rule.selector})`;
      if (body === 'hover') wrap('@media (hover: hover)');
      return out;
    }

    // not-*
    if (name.startsWith('not-')) {
      const body = name.slice(4);
      if (body.startsWith('supports-')) {
        const sub = body.slice('supports-'.length);
        const cond = sub.startsWith('[') ? bracket(sub) : SAFE_IDENT.test(sub) ? `${sub}: var(--bs)` : null;
        return cond ? wrap(`@supports not (${cond})`) : null;
      }
      const val = body.startsWith('[')
        ? bracket(body)
        : Object.hasOwn(PSEUDO, body)
          ? PSEUDO[body]
          : body.startsWith('aria-')
            ? attrSelector('aria', body.slice(5))
            : body.startsWith('data-')
              ? attrSelector('data', body.slice(5))
              : null;
      if (!val) return null;
      add(`:not(${val})`);
      return out;
    }

    // Arbitrary variants: [&>p], [@media(print)], [@supports(display:grid)]
    if (name.startsWith('[') && name.endsWith(']')) {
      const innerRaw = name.slice(1, -1);
      const atMatch = /^@(media|supports|container)\b(.+)$/i.exec(innerRaw);
      if (atMatch) {
        const rest = atMatch[2] as string;
        if (!validArbitrary(rest)) return null;
        return wrap(`@${(atMatch[1] as string).toLowerCase()}${rest.replace(/_/g, ' ')}`);
      }
      const sel = bracket(name);
      if (!sel) return null;
      out.selector = sel.includes('&') ? sel.replaceAll('&', rule.selector) : `${rule.selector}${sel}`;
      return out;
    }

    return null;
  }
}

export const createVariants = (): Variants => new Variants();
