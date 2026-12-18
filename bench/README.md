# Benchmarks

Every number quoted in the main README comes from `bench/results.json`, written by `bench/build.mjs`.

Reproduce: `npm ci && npm run build && npm run bench`. `npm run size` prints the size of the engine itself.

## Inputs

- small: every class in the registry (2,421).
- large: the registry times the variants `''`, `hover:`, `md:`, `dark:`, `md:hover:` (12,105).
- unknown-heavy: large plus 5,000 seeded nonsense words. Both engines get the same list.

## Timing (reported, not gated)

`performance.now()`. One pass is 3 warm-up runs, then 15 measured runs, and the median of those 15. The whole comparison is repeated in 5 passes. Every ratio is computed per pass, and results.json records, per ratio, the median of the 5 pass values plus the min and max across passes. This README quotes them as "median (min-max across 5 passes)". Every statement is about one cold full build of a fixed list of classes, unless it says otherwise. These are single-machine timings: indicative, not a claim about other machines.

- `ours`: `compile(entry, { candidates })`.
- `tailwindCompilePlusBuild`: Tailwind's `compile(entry, { loadStylesheet })` and `.build(candidates)` together, a fresh compiler each run. `buildRatioSetupIncluded` is ours divided by this.
- `tailwindColdBuildOnly`: a fresh Tailwind compiler per run, its `compile` not timed, then a timed `.build(candidates)`. `buildRatioColdBuildOnly` is ours divided by this.
- `incremental`: a warm Tailwind compiler that already built the list, then the list plus one new class (a different one each run), against our `compile` on the list plus that class. We rebuild everything each time and Tailwind reuses its cache, so we are slower here: about 1.3x to 1.5x on these inputs (see the table). We make no incremental or watch-mode speed claim.

Below 1 means we are faster on that machine. Timings are reported; a regression gate against our own baseline is planned but not yet enforced, because the shared self-hosted runners make timings noisy. (Calling `.build` again on the same compiler with the same classes returns Tailwind's cache, so that is never used as a build time.)

## Size (gated on small and large)

Both outputs are minified with esbuild (our `compile` gets `minify: false`), then gzipped at level 9. The gate passes when ours is at most Tailwind's on small and on large. Also recorded, not gated: our own `minify: true` output, and Tailwind's raw output.

`layerGzip` in results.json splits each output into buckets, each esbuild-minified and gzipped on its own: `theme`, `base`, `utilities`, `properties` (every `@property` rule, taken out of whatever layer holds it), `propertiesFallback` (Tailwind's `@layer properties` block of `initial` fallbacks, which we do not emit), and `other` (`@keyframes` rules). `layerNotes` records the `@property` count (77 in each engine), the `@keyframes` in `other` (189 B in each), and the colour-variable measurement below.

What the numbers on large show:

- `properties`: parity (77 `@property` rules: 632 B ours, 614 B Tailwind).
- `utilities`: parity (105,072 B ours, 106,753 B Tailwind).
- `theme`: ours is 2,261 B against 3,871 B. 244 colour variables each. Their gzip as a block of their own is 4.77 B per variable for ours against 11.34 B for Tailwind's, and the rest of the theme layer is the same size (1,057 B against 1,055 B).
- `base`: ours is 1,120 B against 1,289 B. Our preflight is smaller, partly because it is incomplete. Preflight rules Tailwind has that ours lacks today are planned for milestone 3, and the base layer will grow when they land.
- `propertiesFallback`: Tailwind only, 617 B that ours does not have.
- `other`: parity (189 B each for `@keyframes`).

### Results

Apple M1, Node 26, tailwindcss 4.3.5, median (min-max across 5 passes); the source of truth is results.json.

| input | classes | ours / Tailwind, setup included | ours / Tailwind, cold build only | incremental, ours / warm Tailwind |
|---|---|---|---|---|
| small | 2,421 | 0.61x (0.56-0.64) | 0.69x (0.64-0.75) | 2.80x (2.60-2.98) |
| large | 12,105 | 0.54x (0.52-0.56) | 0.53x (0.52-0.58) | 1.34x (1.32-1.38) |
| unknown-heavy | 17,105 | 0.53x (0.45-0.54) | 0.52x (0.47-0.59) | 1.39x (1.37-1.47) |

Incremental, in words: about 1.34x on large (up to 1.38x), 2.80x on small, 1.39x on unknown-heavy. We are slower there today.

Size, gzip level 9 after esbuild minify (gated): small 24,739 B ours against 27,177 B Tailwind; large 109,100 B against 113,007 B.
