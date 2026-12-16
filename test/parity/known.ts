/**
 * Known parity differences, by class, then property: each entry needs a comment with its reason.
 * A class listed here (even with no properties) may also have no effect in either system.
 * An engine fix is preferred to an entry here.
 */
export const known: Record<string, string[]> = {
  // Tailwind writes justify-content: baseline, which no browser accepts: no effect in either system.
  'justify-baseline': [],
  'md:justify-baseline': [],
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
  [
    /^-?outline(?:-(?:\d+|offset-\d+|hidden|none|solid|dashed|dotted|double))?$/,
    'M2 Task 3: outline width, style and offset',
  ],
  [/^ring(?:-\d+|-inset|-offset-\d+)?$/, 'M2 Task 3: ring width, inset and offset width'],
  [/^decoration-(?:\d+|auto|from-font|solid|double|dotted|dashed|wavy)$/, 'M2 Task 6: decoration style and thickness'],
  [/^bg-blend-/, 'M2 Task 8: blend modes'],
  [/^border-(?:bs|be)(?:-|$)/, 'M2 Task 3: logical block borders'],
  [/^-?inset-(?:s|e|bs|be)-/, 'M2 Task 4: logical insets'],
  [/^(?:(?:min|max)-)?(?:block|inline)-(?!(?:table|block|flex|grid)$)/, 'M2 Task 4: logical sizes'],
  [/^(?:inline-table|box-decoration-.+|not-sr-only)$/, 'M2 Task 4: layout extras'],
  [/^(?:grid-(?:cols|rows|flow)-|justify-(?:items|self)-)/, 'M2 Task 5: grid'],
  [
    /^(?:text-(?:balance|clip|ellipsis|nowrap|pretty|wrap)|-?underline-offset-.+|normal-nums|content-none)$/,
    'M2 Task 6: typography extras',
  ],
];
