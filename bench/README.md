# Benchmarks

Every number quoted in the main README comes from `bench/results.json`, written by `bench/build.mjs`.

Reproduce: `npm ci && npm run build && npm run bench`. `npm run size` prints the size of the engine itself.

## Inputs

- small: every class in the registry (877).
- large: the registry times the variants `''`, `hover:`, `md:`, `dark:`, `md:hover:` (4,385).
- unknown-heavy: large plus 5,000 seeded nonsense words. Both engines get the same list.

## Timing (never gated)

`performance.now()`, 3 warm-up runs, then 15 measured runs; the median, min and max are recorded.

- `ours`: `compile(entry, { candidates })`.
- `tailwindCompilePlusBuild`: Tailwind's `compile(entry, { loadStylesheet })` and `.build(candidates)` together. This is the like-for-like number.
- `tailwindBuildOnly`: `.build(candidates)` on an already compiled design. Tailwind caches what it has built, so repeated calls with the same candidates return from the cache; this is a cache-hit time, not a build speed. Do not compare it to ours.
- `buildRatioMedian`: ours divided by Tailwind's compile plus build. Below 1 means we are faster on that machine.

Timings vary by machine and load, so CI never gates on them.

## Size (gated on small and large)

Both outputs are minified with esbuild (our `compile` gets `minify: false`), then gzipped at level 9. The gate passes when ours is at most Tailwind's on small and on large. Also recorded, not gated: our own `minify: true` output, and Tailwind's raw output.
