# Benchmarks

What we measure, what we claim, what we do not claim, and how to check it yourself.

Numbers from one machine are indications, not guarantees. Run the benchmarks on yours.

**Speed is not what this package competes on.** It competes on safety by default and on being a Tailwind-compatible engine you can run in more places. We measure build time so that nobody is surprised, and we report the cases where we are slower.

## What we claim

1. **A full build is faster than Tailwind 4.3.5's JavaScript API** on realistic inputs: about 0.48 to 0.65 times its time (so roughly 1.5 to 2 times faster) on builds of about three thousand to fourteen thousand classes.
2. **The output is not larger.** After the same minification and gzip, our CSS is smaller than Tailwind's on the small and the large input, and the smaller one is a gate in CI.
3. **Theme variables cost less.** Our 288 colour variables take about 4.7 bytes of gzip each, against about 10.9 for Tailwind's.

## What we do not claim

- **No general speed claim.** Tailwind v4's native engine is written in Rust. We compare our JavaScript engine against Tailwind's JavaScript package API, on one machine.
- **We are slower in some cases, and say so:**
  - A build whose class list is mostly **unknown** classes is about 1.7 times Tailwind's time, because we run a "did you mean" suggestion search for each unknown class.
  - **Incremental rebuilds** with the plain `compile()` call are slower than Tailwind's warm compiler (about 1.3 times on the large input, and about 2.9 times on the small one). `createEngine()` keeps a per-candidate cache and closes most of that gap, so use it for watch mode and the Vite plugin. We make no watch-mode speed claim.
- **No browser-side performance claim** for the runtime beyond its bounds (4,096 classes by default).
- **Not independently reviewed.** We wrote the benchmark and chose the inputs.
- **Tailwind is the only comparison.** There is no comparison with UnoCSS, Panda CSS or others.

## Results

Apple M1, 8 cores, macOS, Node.js 26.15.0, tailwindcss 4.3.5, esbuild 0.28.2. Median of 15 runs per pass after 3 warm-up runs, repeated in 5 passes; ratios are ours divided by Tailwind's, so below 1.00 means we are faster. Measured on 2026-12-23. Because the benchmark list of classes follows the registry, its sizes change when we add classes, and so do the exact figures.

| Input | Classes | Ours | Tailwind (compile + build) | Ratio, setup included | Ratio, build only |
| --- | ---: | ---: | ---: | ---: | ---: |
| small | 2,767 | 13.1 ms | 20.2 ms | 0.65 (0.58 to 0.68) | 0.73 (0.59 to 0.81) |
| large | 13,835 | 66.9 ms | 139.9 ms | 0.48 (0.43 to 0.55) | 0.55 (0.47 to 0.64) |
| unknown-heavy | 18,835 | 226.0 ms | 132.7 ms | 1.70 (1.54 to 1.78) | 1.74 (1.46 to 1.83) |

Incremental rebuild after adding one class, the plain `compile()` against a warm Tailwind compiler: small 2.91, large 1.34, unknown-heavy 4.34. The same with our `createEngine()` (engine time only): small 1.00, large 0.55, unknown-heavy 0.57.

Output size after esbuild minification and gzip (level 9), and our own `minify` option:

| Input | Ours | Tailwind | Ours, own minify |
| --- | ---: | ---: | ---: |
| small | 29,485 B | 31,517 B | 29,427 B |
| large | 127,645 B | 131,220 B | 127,318 B |

The engine itself is 148,427 bytes minified and 36,732 bytes gzipped (`npm run size`).

The full machine details, the per-layer sizes and every pass are in [`bench/results.json`](bench/results.json), and the method is in [`bench/README.md`](bench/README.md). Some figures in the README and in `bench/README.md` come from earlier runs on a smaller class list, so they differ by a few percent from the table above; `bench/results.json` is the record of the last committed run.

## How to reproduce

```sh
git clone https://github.com/BrishStack/css.git
cd css
npm ci
npm run build
npm run bench    # writes bench/results.json
npm run size     # the engine's own size
```

Run it a few times and close other applications. Timings move by several percent between runs, and a busy machine can move them far more.

## If you find a flaw

A rigged input, a measurement mistake or a missing comparison is a bug in this document. Open an issue with the details; corrections are published in this file, not removed.
