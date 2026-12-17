/** Families named by two words: a class starting with one of these belongs to it. */
export const TWO_WORD = [
  'scroll-m',
  'scroll-p',
  'drop-shadow',
  'inset-shadow',
  'inset-ring',
  'text-shadow',
  'line-clamp',
  'bg-linear',
  'bg-radial',
  'bg-conic',
];

/** Families whose rules style the element's children (`:where(.x > :not(:last-child))`): their probes get three. */
export const CHILD_FAMILIES: readonly string[] = ['space', 'divide'];

/** Tailwind's numeric font-variant classes (`tabular-nums`, `ordinal`…): one family, `font-variant`. */
const FONT_VARIANT = /-(?:nums|fractions)$|^(?:ordinal|slashed-zero)$/;

/**
 * A class's family: its first dash-word after its variants and a leading `-`, a two-word family,
 * or `font-variant`. Variant stripping handles simple variants only (`md:`, `hover:`): Tailwind's
 * class list has no variants, so `*:` and `group-hover/name:` need no handling.
 */
export function familyOf(cls: string): string {
  const base = cls.replace(/^(?:[\w-]+:)+/, '').replace(/^-/, '');
  if (FONT_VARIANT.test(base)) return 'font-variant';
  return TWO_WORD.find((f) => base.startsWith(f)) ?? (base.split('-')[0] as string);
}

/**
 * The families switched on: the parity, order and vocabulary suites cover each. Later tasks only append.
 * Entries are `familyOf` names (`place`, not `place-content`), and each must have a Tailwind class.
 */
export const ENABLED: readonly string[] = [
  // Milestone 1: the families of every class createRegistry().list() gave.
  'absolute',
  'basis',
  'bg',
  'block',
  'border',
  'bottom',
  'box',
  'capitalize',
  'collapse',
  'content',
  'contents',
  'end',
  'fixed',
  'flex',
  'flow',
  'font',
  'gap',
  'grid',
  'grow',
  'h',
  'hidden',
  'inline',
  'inset',
  'invisible',
  'italic',
  'items',
  'justify',
  'leading',
  'left',
  'line',
  'lowercase',
  'm',
  'max',
  'mb',
  'me',
  'min',
  'ml',
  'mr',
  'ms',
  'mt',
  'mx',
  'my',
  'no',
  'normal',
  'not',
  'opacity',
  'overflow',
  'p',
  'pb',
  'pe',
  'pl',
  'pr',
  'ps',
  'pt',
  'px',
  'py',
  'relative',
  'right',
  'rounded',
  'self',
  'shadow',
  'shrink',
  'size',
  'start',
  'static',
  'sticky',
  'text',
  'top',
  'tracking',
  'truncate',
  'underline',
  'uppercase',
  'visible',
  'w',
  'whitespace',
  'z',
  // M2 Task 2: colour utilities, backgrounds and gradients.
  'accent',
  'caret',
  'fill',
  'stroke',
  'decoration',
  'outline',
  'ring',
  'placeholder',
  'from',
  'via',
  'to',
  'bg-linear',
  'bg-radial',
  'bg-conic',
  // M2 Task 3: borders and edges.
  'inset-ring',
  'divide',
  'space',
  // M2 Task 4: layout and spacing extras.
  'sr',
  'isolate',
  'isolation',
  'object',
  'aspect',
  'container',
  'mbs',
  'mbe',
  'pbs',
  'pbe',
  'order',
  'scroll-m',
  'scroll-p',
  'snap',
  'overscroll',
  'columns',
  'break',
  'float',
  'clear',
  'table',
  // M2 Task 5: grid.
  'col',
  'row',
  'auto',
  'place',
];
