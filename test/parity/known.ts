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
  // Firefox does not accept text-wrap: pretty: no effect in either system there.
  'text-pretty': [],
  'md:text-pretty': [],
  // Chromium and Firefox do not accept mix-blend-mode: plus-darker: no effect in either system there.
  'mix-blend-plus-darker': [],
  'md:mix-blend-plus-darker': [],
  // No browser accepts break-before/after: all, and Firefox neither avoid-page nor column there: both systems
  // write the same declaration, which has no effect where it is not accepted.
  ...Object.fromEntries(
    ['all', 'avoid-page', 'column']
      .flatMap((v) => [`break-before-${v}`, `break-after-${v}`])
      .flatMap((c) => [c, `md:${c}`])
      .map((c) => [c, []]),
  ),
  // Firefox on Linux has no font smoothing (-moz-osx-font-smoothing is macOS only): no effect in either system there.
  ...Object.fromEntries(['antialiased', 'subpixel-antialiased'].flatMap((c) => [c, `md:${c}`]).map((c) => [c, []])),
  // Firefox does not report scrollbar-width changes in headless getComputedStyle.
  ...Object.fromEntries(
    ['scrollbar-auto', 'scrollbar-none', 'scrollbar-thin'].flatMap((c) => [c, `md:${c}`]).map((c) => [c, []]),
  ),
  // WebKit does not support forced-color-adjust.
  ...Object.fromEntries(
    ['forced-color-adjust-auto', 'forced-color-adjust-none'].flatMap((c) => [c, `md:${c}`]).map((c) => [c, []]),
  ),
  // WebKit does not apply SVG box values (fill-box/stroke-box/view-box) to HTML div elements.
  ...Object.fromEntries(
    ['mask-clip', 'mask-origin']
      .flatMap((p) => ['fill', 'stroke', 'view'].map((b) => `${p}-${b}`))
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
export const uncompiled: [pattern: RegExp, reason: string][] = [];
