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

const PSEUDO: Record<string, string> = {
  first: ':first-child',
  last: ':last-child',
  only: ':only-child',
  odd: ':nth-child(odd)',
  even: ':nth-child(even)',
  visited: ':visited',
  checked: ':checked',
  required: ':required',
  invalid: ':invalid',
  'focus-within': ':focus-within',
  hover: ':hover',
  focus: ':focus',
  'focus-visible': ':focus-visible',
  active: ':active',
  enabled: ':enabled',
  disabled: ':disabled',
};
const ELEMENT = ['placeholder', 'before', 'after'];
const SCREENS = ['sm', 'md', 'lg', 'xl', '2xl'];
// Tailwind's sort order: pseudo-elements, structural, state, then max-*, min-width, dark.
const ORDER = [...ELEMENT, ...Object.keys(PSEUDO), ...SCREENS.map((s) => `max-${s}`).reverse(), ...SCREENS, 'dark'];

export class Variants {
  has(name: string): boolean {
    return ORDER.includes(name);
  }

  order(name: string): number {
    return ORDER.indexOf(name);
  }

  // Arbitrary and bracketed variants are milestone 2; their content must go through parse.ts validArbitrary first.
  apply(name: string, rule: Rule, theme: Theme): Rule | null {
    if (!this.has(name)) return null;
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
    const element = ELEMENT.includes(name);
    // A pseudo-element must be last: `.x::before:hover` and `.x::before > *` match nothing, so `before:hover`
    // and `before:space-x-4` yield nothing (Tailwind's nested `:where(& > …)` under `::before` matches nothing either).
    if (element && inner) return null;
    if (PSEUDO[name] || element) {
      add(element ? `::${name}` : (PSEUDO[name] as string));
      if (name === 'hover') wrap('@media (hover: hover)');
      if (name === 'before' || name === 'after') {
        out.declarations = [['content', 'var(--bs-content)'], ...rule.declarations];
        out.atProperties = [...(rule.atProperties ?? []), '--bs-content'];
      }
      return out;
    }
    if (name === 'dark') return wrap('@media (prefers-color-scheme: dark)');
    const max = name.startsWith('max-');
    // Tailwind inlines the value and does not emit the variable, so it is not marked used.
    const bp = theme.get(`--breakpoint-${max ? name.slice(4) : name}`);
    return bp === undefined ? null : wrap(`@media (width ${max ? '<' : '>='} ${bp})`);
  }
}

export const createVariants = (): Variants => new Variants();
