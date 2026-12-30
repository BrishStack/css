import type { Candidate } from './parse.js';
import { defaultTheme } from './theme/defaults.js';
import { Theme } from './theme/theme.js';

export type Declaration = [property: string, value: string];
export type CompileFn = (c: Candidate, theme: Theme) => Declaration[] | null;

export interface UtilityOptions {
  negative?: boolean;
  modifier?: boolean;
  /** Example values for list(): `''` stands for the bare root. */
  values?: string[];
  /**
   * Names of the @property registrations (in AT_PROPERTIES) the utility needs when its output uses one of them,
   * or a function of its output that gives them, where Tailwind registers by branch (a ring width, not its colour).
   */
  atProperties?: string[] | ((decls: Declaration[]) => string[]);
  /** A pseudo-element the rule targets, such as `::placeholder`: variants add their selectors before it. */
  pseudo?: string;
  /** The rule styles the element's children but the last, with Tailwind's `:where(.x > :not(:last-child))`. */
  children?: boolean;
}

/**
 * A declaration with this property is never written: like Tailwind's `--tw-sort`, it names the
 * property the rule sorts by, and the declarations after it count but do not sort. With an empty
 * value, last, it only counts.
 */
export const SORT = '--bs-sort';

/**
 * A declaration whose property starts with `@` is an at-rule: the declarations after it, up to the next one,
 * go in a copy of the rule inside it, as Tailwind nests `@media (forced-colors: active)` in `outline-hidden`.
 * User text cannot make one: an arbitrary property's name starts with a letter or a dash.
 */
export const isAtRule = (p: string): boolean => p.startsWith('@');

interface Functional extends UtilityOptions {
  compile: CompileFn;
}

const none = (name: string, syntax = '*', initial?: string) =>
  `@property ${name} { syntax: "${syntax}"; inherits: false;${initial ? ` initial-value: ${initial};` : ''} }`;

/** Tailwind's @property registrations, renamed, keyed by variable. */
export const AT_PROPERTIES: Record<string, string> = {
  '--bs-border-spacing-x': none('--bs-border-spacing-x', '<length>', '0'),
  '--bs-border-spacing-y': none('--bs-border-spacing-y', '<length>', '0'),
  '--bs-content': none('--bs-content', '*', '""'),
  '--bs-border-line-style': none('--bs-border-line-style', '*', 'solid'),
  '--bs-font-weight': none('--bs-font-weight'),
  '--bs-leading': none('--bs-leading'),
  '--bs-tracking': none('--bs-tracking'),
  '--bs-shadow': none('--bs-shadow', '*', '0 0 #0000'),
  '--bs-shadow-color': none('--bs-shadow-color'),
  '--bs-shadow-alpha': none('--bs-shadow-alpha', '<percentage>', '100%'),
  '--bs-inset-shadow': none('--bs-inset-shadow', '*', '0 0 #0000'),
  '--bs-inset-shadow-color': none('--bs-inset-shadow-color'),
  '--bs-inset-shadow-alpha': none('--bs-inset-shadow-alpha', '<percentage>', '100%'),
  '--bs-ring-color': none('--bs-ring-color'),
  '--bs-ring-shadow': none('--bs-ring-shadow', '*', '0 0 #0000'),
  '--bs-inset-ring-color': none('--bs-inset-ring-color'),
  '--bs-inset-ring-shadow': none('--bs-inset-ring-shadow', '*', '0 0 #0000'),
  '--bs-ring-inset': none('--bs-ring-inset'),
  '--bs-ring-offset-width': none('--bs-ring-offset-width', '<length>', '0px'),
  '--bs-ring-offset-color': none('--bs-ring-offset-color', '*', '#fff'),
  '--bs-ring-offset-shadow': none('--bs-ring-offset-shadow', '*', '0 0 #0000'),
  '--bs-outline-style': none('--bs-outline-style', '*', 'solid'),
  '--bs-space-x-reverse': none('--bs-space-x-reverse', '*', '0'),
  '--bs-space-y-reverse': none('--bs-space-y-reverse', '*', '0'),
  '--bs-divide-x-reverse': none('--bs-divide-x-reverse', '*', '0'),
  '--bs-divide-y-reverse': none('--bs-divide-y-reverse', '*', '0'),
  '--bs-gradient-position': none('--bs-gradient-position'),
  '--bs-gradient-from': none('--bs-gradient-from', '<color>', '#0000'),
  '--bs-gradient-via': none('--bs-gradient-via', '<color>', '#0000'),
  '--bs-gradient-to': none('--bs-gradient-to', '<color>', '#0000'),
  '--bs-gradient-stops': none('--bs-gradient-stops'),
  '--bs-gradient-via-stops': none('--bs-gradient-via-stops'),
  '--bs-gradient-from-position': none('--bs-gradient-from-position', '<length-percentage>', '0%'),
  '--bs-gradient-via-position': none('--bs-gradient-via-position', '<length-percentage>', '50%'),
  '--bs-gradient-to-position': none('--bs-gradient-to-position', '<length-percentage>', '100%'),
  '--bs-scroll-snap-strictness': none('--bs-scroll-snap-strictness', '*', 'proximity'),
  '--bs-ordinal': none('--bs-ordinal'),
  '--bs-slashed-zero': none('--bs-slashed-zero'),
  '--bs-numeric-figure': none('--bs-numeric-figure'),
  '--bs-numeric-spacing': none('--bs-numeric-spacing'),
  '--bs-numeric-fraction': none('--bs-numeric-fraction'),
  '--bs-text-shadow-color': none('--bs-text-shadow-color'),
  '--bs-text-shadow-alpha': none('--bs-text-shadow-alpha', '<percentage>', '100%'),
  '--bs-translate-x': none('--bs-translate-x', '*', '0'),
  '--bs-translate-y': none('--bs-translate-y', '*', '0'),
  '--bs-translate-z': none('--bs-translate-z', '*', '0'),
  '--bs-scale-x': none('--bs-scale-x', '*', '1'),
  '--bs-scale-y': none('--bs-scale-y', '*', '1'),
  '--bs-scale-z': none('--bs-scale-z', '*', '1'),
  '--bs-rotate-x': none('--bs-rotate-x'),
  '--bs-rotate-y': none('--bs-rotate-y'),
  '--bs-rotate-z': none('--bs-rotate-z'),
  '--bs-skew-x': none('--bs-skew-x'),
  '--bs-skew-y': none('--bs-skew-y'),
  '--bs-duration': none('--bs-duration'),
  '--bs-ease': none('--bs-ease'),
  '--bs-blur': none('--bs-blur'),
  '--bs-brightness': none('--bs-brightness'),
  '--bs-contrast': none('--bs-contrast'),
  '--bs-grayscale': none('--bs-grayscale'),
  '--bs-hue-rotate': none('--bs-hue-rotate'),
  '--bs-invert': none('--bs-invert'),
  '--bs-opacity': none('--bs-opacity'),
  '--bs-saturate': none('--bs-saturate'),
  '--bs-sepia': none('--bs-sepia'),
  '--bs-drop-shadow': none('--bs-drop-shadow'),
  '--bs-drop-shadow-color': none('--bs-drop-shadow-color'),
  '--bs-drop-shadow-alpha': none('--bs-drop-shadow-alpha', '<percentage>', '100%'),
  '--bs-drop-shadow-size': none('--bs-drop-shadow-size'),
  '--bs-backdrop-blur': none('--bs-backdrop-blur'),
  '--bs-backdrop-brightness': none('--bs-backdrop-brightness'),
  '--bs-backdrop-contrast': none('--bs-backdrop-contrast'),
  '--bs-backdrop-grayscale': none('--bs-backdrop-grayscale'),
  '--bs-backdrop-hue-rotate': none('--bs-backdrop-hue-rotate'),
  '--bs-backdrop-invert': none('--bs-backdrop-invert'),
  '--bs-backdrop-alpha': none('--bs-backdrop-alpha'),
  '--bs-backdrop-saturate': none('--bs-backdrop-saturate'),
  '--bs-backdrop-sepia': none('--bs-backdrop-sepia'),
  '--bs-pan-x': none('--bs-pan-x'),
  '--bs-pan-y': none('--bs-pan-y'),
  '--bs-pinch-zoom': none('--bs-pinch-zoom'),
  '--bs-contain-size': none('--bs-contain-size'),
  '--bs-contain-layout': none('--bs-contain-layout'),
  '--bs-contain-paint': none('--bs-contain-paint'),
  '--bs-contain-style': none('--bs-contain-style'),
  '--bs-scrollbar-thumb': none('--bs-scrollbar-thumb', '<color>', '#0000'),
  '--bs-scrollbar-track': none('--bs-scrollbar-track', '<color>', '#0000'),
  '--bs-mask-linear': none('--bs-mask-linear', '*', 'linear-gradient(#fff, #fff)'),
  '--bs-mask-radial': none('--bs-mask-radial', '*', 'linear-gradient(#fff, #fff)'),
  '--bs-mask-conic': none('--bs-mask-conic', '*', 'linear-gradient(#fff, #fff)'),
  '--bs-mask-left': none('--bs-mask-left', '*', 'linear-gradient(#fff, #fff)'),
  '--bs-mask-right': none('--bs-mask-right', '*', 'linear-gradient(#fff, #fff)'),
  '--bs-mask-bottom': none('--bs-mask-bottom', '*', 'linear-gradient(#fff, #fff)'),
  '--bs-mask-top': none('--bs-mask-top', '*', 'linear-gradient(#fff, #fff)'),
  '--bs-mask-top-from-position': none('--bs-mask-top-from-position', '*', '0%'),
  '--bs-mask-top-to-position': none('--bs-mask-top-to-position', '*', '100%'),
  '--bs-mask-top-from-color': none('--bs-mask-top-from-color', '*', 'black'),
  '--bs-mask-top-to-color': none('--bs-mask-top-to-color', '*', 'transparent'),
  '--bs-mask-right-from-position': none('--bs-mask-right-from-position', '*', '0%'),
  '--bs-mask-right-to-position': none('--bs-mask-right-to-position', '*', '100%'),
  '--bs-mask-right-from-color': none('--bs-mask-right-from-color', '*', 'black'),
  '--bs-mask-right-to-color': none('--bs-mask-right-to-color', '*', 'transparent'),
  '--bs-mask-bottom-from-position': none('--bs-mask-bottom-from-position', '*', '0%'),
  '--bs-mask-bottom-to-position': none('--bs-mask-bottom-to-position', '*', '100%'),
  '--bs-mask-bottom-from-color': none('--bs-mask-bottom-from-color', '*', 'black'),
  '--bs-mask-bottom-to-color': none('--bs-mask-bottom-to-color', '*', 'transparent'),
  '--bs-mask-left-from-position': none('--bs-mask-left-from-position', '*', '0%'),
  '--bs-mask-left-to-position': none('--bs-mask-left-to-position', '*', '100%'),
  '--bs-mask-left-from-color': none('--bs-mask-left-from-color', '*', 'black'),
  '--bs-mask-left-to-color': none('--bs-mask-left-to-color', '*', 'transparent'),
  '--bs-mask-linear-position': none('--bs-mask-linear-position', '*', '0deg'),
  '--bs-mask-linear-from-position': none('--bs-mask-linear-from-position', '*', '0%'),
  '--bs-mask-linear-to-position': none('--bs-mask-linear-to-position', '*', '100%'),
  '--bs-mask-linear-from-color': none('--bs-mask-linear-from-color', '*', 'black'),
  '--bs-mask-linear-to-color': none('--bs-mask-linear-to-color', '*', 'transparent'),
  '--bs-mask-radial-shape': none('--bs-mask-radial-shape', '*', 'ellipse'),
  '--bs-mask-radial-size': none('--bs-mask-radial-size', '*', 'farthest-corner'),
  '--bs-mask-radial-position': none('--bs-mask-radial-position', '*', 'center'),
  '--bs-mask-radial-from-position': none('--bs-mask-radial-from-position', '*', '0%'),
  '--bs-mask-radial-to-position': none('--bs-mask-radial-to-position', '*', '100%'),
  '--bs-mask-radial-from-color': none('--bs-mask-radial-from-color', '*', 'black'),
  '--bs-mask-radial-to-color': none('--bs-mask-radial-to-color', '*', 'transparent'),
  '--bs-mask-conic-position': none('--bs-mask-conic-position', '*', '0deg'),
  '--bs-mask-conic-from-position': none('--bs-mask-conic-from-position', '*', '0%'),
  '--bs-mask-conic-to-position': none('--bs-mask-conic-to-position', '*', '100%'),
  '--bs-mask-conic-from-color': none('--bs-mask-conic-from-color', '*', 'black'),
  '--bs-mask-conic-to-color': none('--bs-mask-conic-to-color', '*', 'transparent'),
};

export class Registry {
  readonly #static = new Map<string, Declaration[]>();
  readonly #functional = new Map<string, Functional>();
  readonly #theme = new Theme(defaultTheme);

  staticUtility(name: string, decls: Declaration[]): void {
    this.#static.set(name, decls);
  }

  functionalUtility(root: string, compile: CompileFn, options: UtilityOptions = {}): void {
    this.#functional.set(root, { ...options, compile });
  }

  isRoot(root: string): boolean {
    return this.#static.has(root) || this.#functional.has(root);
  }

  compile(c: Candidate, theme: Theme): Declaration[] | null {
    const decls = this.#compile(c, theme);
    return decls && c.important
      ? decls.map(([p, v]) => [p, (p === SORT && !c.property) || isAtRule(p) ? v : `${v} !important`])
      : decls;
  }

  #compile(c: Candidate, theme: Theme): Declaration[] | null {
    if (c.property) return [[c.property.name, c.property.value]];
    const fixed = !c.value && !c.negative && !c.modifier ? this.#static.get(c.root) : undefined;
    if (fixed) return fixed;
    const u = this.#functional.get(c.root);
    if (!u || (c.negative && !u.negative) || (c.modifier && !u.modifier)) return null;
    const decls = u.compile(c, theme);
    return decls?.length ? decls : null;
  }

  /** Theme defaults to the default theme; pass the user's so their own keys (bg-brand) resolve. */
  properties(c: Candidate, theme: Theme = this.#theme): string[] {
    return (this.#compile(c, theme) ?? []).map(([p]) => p).filter((p) => (p !== SORT || !!c.property) && !isAtRule(p));
  }

  /** The pseudo-element a class's rule targets, or ''. */
  pseudo(c: Candidate): string {
    return (!c.property && this.#functional.get(c.root)?.pseudo) || '';
  }

  /** Whether a class's rule styles the element's children. */
  children(c: Candidate): boolean {
    return !c.property && !!this.#functional.get(c.root)?.children;
  }

  /** The @property blocks a class needs: its utility's group, when its output mentions any of it. */
  atProperties(c: Candidate, theme: Theme = this.#theme): string[] {
    const group = (!c.property && this.#functional.get(c.root)?.atProperties) || [];
    const decls = this.#compile(c, theme) ?? [];
    const text = JSON.stringify(decls);
    const names = !decls.length
      ? []
      : typeof group === 'function'
        ? group(decls)
        : group.some((n) => text.includes(`${n}"`) || text.includes(`${n})`))
          ? group
          : [];
    return names.map((n) => AT_PROPERTIES[n] as string);
  }

  /** The roots that take a value, such as `bg` and `rounded-t`. */
  roots(): string[] {
    return [...this.#functional.keys()];
  }

  list(): string[] {
    const out = [...this.#static.keys()];
    for (const [root, u] of this.#functional) for (const v of u.values ?? []) out.push(v ? `${root}-${v}` : root);
    return out;
  }
}
