# Benchmarks

Every number quoted in the main README comes from `bench/results.json`, written by `bench/build.mjs`.

Reproduce: `npm ci && npm run build && npm run bench`. `npm run size` prints the size of the engine itself.

## Inputs

- small: every class in the registry (877).
- large: the registry times the variants `''`, `hover:`, `md:`, `dark:`, `md:hover:` (4,385).
- unknown-heavy: large plus 5,000 seeded nonsense words. Both engines get the same list.

## Timing (never gated)

`performance.now()`, 3 warm-up runs, then 15 measured runs; the median, min and max are recorded. Every statement below is about one cold full build of a fixed list of classes, on one machine, unless it says otherwise.

- `ours`: `compile(entry, { candidates })`.
- `tailwindCompilePlusBuild`: Tailwind's `compile(entry, { loadStylesheet })` and `.build(candidates)` together, a fresh compiler each run. `buildRatioSetupIncluded` is ours divided by this.
- `tailwindColdBuildOnly`: a fresh Tailwind compiler per run, its `compile` not timed, then a timed `.build(candidates)`. `buildRatioColdBuildOnly` is ours divided by this. It is the less flattering ratio for us; quote it with the other one.
- `incremental`: a warm Tailwind compiler that already built the list, then the list plus one new class (a different one each run), against our `compile` on the list plus that class. We rebuild everything each time and Tailwind reuses its cache, so **we are slower here today (about 1.1x to 1.7x, see results.json)**. We make no incremental or watch-mode speed claim.

Below 1 means we are faster on that machine. Timings vary by machine and load, so CI never gates on them. (Calling `.build` again on the same compiler with the same classes returns Tailwind's cache, so that is never used as a build time.)

## Size (gated on small and large)

Both outputs are minified with esbuild (our `compile` gets `minify: false`), then gzipped at level 9. The gate passes when ours is at most Tailwind's on small and on large. Also recorded, not gated: our own `minify: true` output, and Tailwind's raw output.

`layerGzip` in results.json splits each output by `@layer` (theme, base, utilities, and for Tailwind `properties` and other at-rules), each part esbuild-minified and gzipped on its own. Read it as follows:

- The size advantage comes from the theme layer (our palette has shorter values) and the base layer (our preflight is leaner).
- The utilities layer is at parity: on large ours is about 61 bytes bigger than Tailwind's.
- Our base layer is smaller partly because it is incomplete. Preflight rules Tailwind has that ours lacks today: `hr`, `abbr[title]`, `small`, `sub`/`sup`, `progress`, `summary`, the WebKit date/time and search fixes, the button appearance reset, the placeholder `color-mix` fallback, `:-moz-focusring`, `:-moz-ui-invalid`, and the spin buttons. They are planned for milestone 2, and the base layer will grow when they land.
