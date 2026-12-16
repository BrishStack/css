/**
 * Known parity differences, by class, then property: each entry needs a comment with its reason.
 * A class listed here (even with no properties) may also have no effect in either system.
 * An engine fix is preferred to an entry here. Empty in M1.
 */
export const known: Record<string, string[]> = {};

/**
 * Tailwind classes in an enabled family that we do not compile, each pattern with its reason.
 * The vocabulary test skips them and fails when one compiles; the parity and order corpora leave them out.
 */
export const uncompiled: [pattern: RegExp, reason: string][] = [
  [/-(?:mauve|mist|olive|taupe)-\d+$/, "our palette is our own: it has none of Tailwind 4.3's added scales"],
  [/^shadow-(?:[a-z]+-\d+|black|white|current|inherit|transparent|initial)$/, 'M2 Task 2: shadow colours'],
  [
    /^bg-(?:auto|bottom|center|contain|cover|fixed|left|local|no-repeat|none|right|scroll|top|clip-|origin-|repeat)/,
    'M2 Task 2: background position, size, repeat, attachment, clip, origin and bg-none',
  ],
  [/^bg-blend-/, 'M2 Task 8: blend modes'],
  [/^border-(?:bs|be)(?:-|$)/, 'M2 Task 3: logical block borders'],
  [/^-?inset-(?:s|e|bs|be)-/, 'M2 Task 4: logical insets'],
  [/^(?:(?:min|max)-)?(?:block|inline)-(?!(?:table|block|flex|grid)$)/, 'M2 Task 4: logical sizes'],
  [/^(?:inline-table|box-decoration-.+|not-sr-only)$/, 'M2 Task 4: layout extras'],
  [
    /^(?:(?:content-(?:baseline|normal|stretch)|justify-(?:baseline|normal))|(?:content|items|self|justify)-(?:center-safe|end-safe|baseline-last)|font-stretch-.+|rounded-(?:ss|se|ee|es)(?:-.+)?|border-(?:collapse|separate|spacing-.+)|shadow-inner)$/,
    'M2 Task 1: milestone 1 gaps, filled in the next commit',
  ],
  [/^(?:grid-(?:cols|rows|flow)-|justify-(?:items|self)-)/, 'M2 Task 5: grid'],
  [
    /^(?:text-(?:balance|clip|ellipsis|nowrap|pretty|wrap)|-?underline-offset-.+|normal-nums|content-none)$/,
    'M2 Task 6: typography extras',
  ],
];
