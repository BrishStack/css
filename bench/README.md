# Benchmarks

Every number quoted in the main README comes from `bench/results.json`, written by `bench/build.mjs`.

Reproduce: `npm ci && npm run build && npm run bench`. `npm run size` prints the size of the engine itself.

## Inputs

- small: every class in the registry (877).
- large: the registry times the variants `''`, `hover:`, `md:`, `dark:`, `md:hover:` (4,385).
- unknown-heavy: large plus 5,000 seeded nonsense words. Both engines get the same list.

## Timing (reported, not gated)

`performance.now()`. One pass is 3 warm-up runs, then 15 measured runs, and the median of those 15. The whole comparison is repeated in 5 passes. Every ratio is computed per pass, and results.json records, per ratio, the median of the 5 pass values plus the min and max across passes. This README quotes them as "median (min-max across 5 passes)". Every statement is about one cold full build of a fixed list of classes, unless it says otherwise. These are single-machine timings: indicative, not a claim about other machines.

- `ours`: `compile(entry, { candidates })`.
- `tailwindCompilePlusBuild`: Tailwind's `compile(entry, { loadStylesheet })` and `.build(candidates)` together, a fresh compiler each run. `buildRatioSetupIncluded` is ours divided by this.
- `tailwindColdBuildOnly`: a fresh Tailwind compiler per run, its `compile` not timed, then a timed `.build(candidates)`. `buildRatioColdBuildOnly` is ours divided by this.
- `incremental`: a warm Tailwind compiler that already built the list, then the list plus one new class (a different one each run), against our `compile` on the list plus that class. We rebuild everything each time and Tailwind reuses its cache, so we are not faster here: about even to slower, depending on the input (see the table). We make no incremental or watch-mode speed claim.

Below 1 means we are faster on that machine. Timings are reported; a regression gate against our own baseline is planned but not yet enforced, because the shared self-hosted runners make timings noisy. (Calling `.build` again on the same compiler with the same classes returns Tailwind's cache, so that is never used as a build time.)

## Size (gated on small and large)

Both outputs are minified with esbuild (our `compile` gets `minify: false`), then gzipped at level 9. The gate passes when ours is at most Tailwind's on small and on large. Also recorded, not gated: our own `minify: true` output, and Tailwind's raw output.

`layerGzip` in results.json splits each output into buckets, each esbuild-minified and gzipped on its own: `theme`, `base`, `utilities`, `properties` (every `@property` rule, taken out of whatever layer holds it), and `propertiesFallback` (Tailwind's `@layer properties` block of `initial` fallbacks, which we do not emit). `layerNotes` records the `@property` count (18 in each engine), the contents of any `other` bucket (empty for both), and the colour-variable measurement below.

What the numbers on large show:

- `properties`: parity. Both emit the same 18 `@property` rules (251 B ours, 249 B Tailwind).
- `utilities`: parity, ours about 61 B bigger.
- `theme`: ours is 1,950 B against 3,558 B. 244 colour variables each. Their gzip as a block of their own is 4.77 B per variable for ours against 11.34 B for Tailwind's, and the rest of the theme layer is the same size (755 B against 753 B). So the theme difference is the colour values, measured; the likely reason is our palette's shorter notation, which this benchmark does not isolate further.
- `base`: ours is 784 B against 1,289 B. Our preflight is smaller, partly because it is incomplete. Preflight rules Tailwind has that ours lacks today: `hr`, `abbr[title]`, `small`, `sub`/`sup`, `progress`, `summary`, the WebKit date/time and search fixes, the button appearance reset, the placeholder `color-mix` fallback, `:-moz-focusring`, `:-moz-ui-invalid`, and the spin buttons. They are planned for milestone 2, and the base layer will grow when they land.
- `propertiesFallback`: Tailwind only, 288 B that ours does not have.

### Results

Apple M1, Node 26, tailwindcss 4.3.5, median (min-max across 5 passes); the source of truth is results.json.

| input | classes | ours / Tailwind, setup included | ours / Tailwind, cold build only | incremental, ours / warm Tailwind |
|---|---|---|---|---|
| small | 877 | 0.33x (0.26-0.35) | 0.44x (0.39-0.51) | 1.52x (1.31-1.80) |
| large | 4,385 | 0.36x (0.33-0.39) | 0.39x (0.38-0.41) | 1.05x (1.05-1.27) |
| unknown-heavy | 9,385 | 0.36x (0.35-0.36) | 0.37x (0.35-0.38) | 1.14x (1.07-1.32) |

Incremental, in words: about 1.05x on large (up to 1.27x), 1.5x on small, 1.1x on unknown-heavy. We are slower there today.

Size, gzip level 9 after esbuild minify (gated): small 9,310 B ours against 11,519 B Tailwind; large 35,178 B against 37,402 B.
