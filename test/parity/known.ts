/**
 * Known parity differences, by class, then property: each entry needs a comment with its reason.
 * A class listed here (even with no properties) may also have no effect in either system.
 * An engine fix is preferred to an entry here.
 */
export const known: Record<string, string[]> = {
  // Tailwind writes justify-content: baseline, which no browser accepts: no effect in either system.
  'justify-baseline': [],
  'md:justify-baseline': [],
  // WebKit does not accept place-content: baseline: no effect in either system there.
  'place-content-baseline': [],
  'md:place-content-baseline': [],
  // No browser accepts break-before/after: all, and Firefox neither avoid-page nor column there: both systems
  // write the same declaration, which has no effect where it is not accepted.
  ...Object.fromEntries(
    ['all', 'avoid-page', 'column']
      .flatMap((v) => [`break-before-${v}`, `break-after-${v}`])
      .flatMap((c) => [c, `md:${c}`])
      .map((c) => [c, []]),
  ),
};

/**
 * Classes whose rule already targets a pseudo-element (`::placeholder`) or the element's children (`space-*`,
 * `divide-*`). Tailwind nests that inside its `::before` rule, where it matches nothing, and we do not compile
 * the pair: their `before:` forms leave the corpus.
 */
export const noBefore = /^-?(?:placeholder|space|divide)-/;

/**
 * Tailwind classes in an enabled family that we do not compile, each pattern with its reason.
 * The vocabulary test skips them and fails when one compiles; the parity and order corpora leave them out.
 */
export const uncompiled: [pattern: RegExp, reason: string][] = [
  [/-(?:mauve|mist|olive|taupe)-\d+$/, "our palette is our own: it has none of Tailwind 4.3's added scales"],
  [/^decoration-(?:\d+|auto|from-font|solid|double|dotted|dashed|wavy)$/, 'M2 Task 6: decoration style and thickness'],
  [/^bg-blend-/, 'M2 Task 8: blend modes'],
  [
    /^(?:text-(?:balance|clip|ellipsis|nowrap|pretty|wrap)|-?underline-offset-.+|normal-nums|content-none)$/,
    'M2 Task 6: typography extras',
  ],
];
