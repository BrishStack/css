# @brishstack/css

Tailwind's vocabulary, in one small TypeScript engine with zero dependencies: class names in, layered CSS out. Safe by default, with or without a build step.

## Status

All ten milestones are implemented. While the version is `0.x`, a minor release may contain breaking changes, each listed in the changelog.

| Area | What ships |
|---|---|
| Vocabulary | All 171 Tailwind 4.3.5 utility families (**23,286 / 23,286 classes, 100.0%**, with the Tailwind colour preset) |
| Colours | Our own palette of 15 colours and 5 greys (`bg-cobalt-600`, `text-ash-700`); Tailwind's names and exact values through `@import "@brishstack/css/presets/tailwind-colors.css";` |
| Variants | All 88 Tailwind variants (`group-*`/`peer-*` named, `not-*`, `in-*`, `has-*`, `aria-*`, `data-*`, `nth-*`, `supports-*`, `@container`, arbitrary variants), validated & fuzzed |
| Components & merging | 50+ bare-name components in `@layer bs.components`, unified block directives (`@base`, `@components`, `@utilities`, `@variants`) plus legacy `@component`/`@utility`/`@custom-variant`, flat `&:pseudo` output for iOS 16.4, `bx()` conflict-resolving merger, typed `variants()` (`@brishstack/css/merge`) |
| Directives & base | Complete preflight, `@theme` (including scoped `@theme dark` / `@theme [selector]` / `@theme (prefers-color-scheme: dark)`; `.light` gives back what a dark theme changes), `@keyframes`, `@base`, `@components`, `@utilities`, `@variants`, `@prefix`, `@source`, typo suggestions |
| Theme colours | `canvas`, `surface`, `soft`, `ink`, `quiet`, `line`, `edge`, `primary`, `danger`, `success`, `warning`, `info` (with `on-*`, `*-text` and `*-soft`), and `--radius-control`, `--radius-corner`, `--radius-panel`. Every component class reads them, so a few `@theme` values restyle all of them |
| Typed tokens | `src/theme/tokens.d.ts`, `generateTokensDts()`, `tokenNames()`, `tokenVar()` (`@brishstack/css/tokens`, `npm run tokens`) |
| Build tools | `bscss` CLI (`build`/`list`/`--watch`/`--minify`, config warnings on `stderr`), `scanText()`/`scanTexts()`, per-candidate cached `createEngine()`, `@brishstack/css/vite` plugin with HMR (default port `2747`) |
| Safe runtime | `@brishstack/css/runtime`: `adoptedStyleSheets`, sync initial pass, `MutationObserver`, server warm-up, `darkMode: 'class' \| 'media'`, `url()` blocked by default with `allowedUrls`, bounded `maxClasses`/`maxClassLength` |
| Editor tooling | `@brishstack/css/tooling` (`sortClasses`, `getCompletions`, `getHover`, `getDiagnostics`, `createTooling` for a project's own stylesheet), `@brishstack/css/prettier` (`sortMarkupClasses`, `prettierPlugin`) |

## Install

```sh
npm install @brishstack/css
```

Write an `input.css` holding `@import "@brishstack/css";`, then build the classes your files use:

```sh
npx bscss build input.css -o out.css
```

With Vite, use the plugin from `@brishstack/css/vite` instead. It finds the classes in your project's files by itself.

Both read a library's stylesheet: `@import "some-kit/theme.css";` brings in its `@theme` values and the files its `@source` rules name.

## Quick example

```ts
import { bx, compile, variants } from '@brishstack/css';

const { css, classes, warnings } = compile('@import "@brishstack/css";\n@theme { --color-brand: #0a6; }', {
  candidates: ['btn', 'btn-primary', 'flex', 'p-4', 'hover:bg-brand', 'md:text-lg'],
});

bx('p-2 px-4', 'p-6'); // 'p-6'
bx('btn', 'btn-sm', 'btn-lg', { 'px-8': true }); // 'btn btn-lg px-8'

const button = variants({
  base: 'btn',
  variants: { intent: { primary: 'btn-primary', ghost: 'btn-ghost' } },
  defaultVariants: { intent: 'primary' },
});
```

## The evidence

### Parity

`test/browser/parity.test.ts` compiles every Tailwind 4.3.5 class in all 171 enabled families (21,042 base classes), plus its `hover:`, `md:`, `dark:` and `before:` forms, with our engine and with Tailwind 4.3.5. It loads both sheets in Chromium, Firefox and WebKit and compares computed styles.

- **Result:** zero actual CSS mismatches across Chromium, Firefox, and WebKit.
- Colour-valued properties are compared by property set (the preset with Tailwind's colours is on for this suite), except `current`, `inherit`, `transparent`, `black` and `white`, which match exactly.
- Shadows, gradients (`background-image`, `mask-image`), and filters are compared without their colours.
- Unavoidable browser-engine differences are documented with reasons in `test/parity/known.ts`.

### Size

Both sides carry both palettes (ours and Tailwind's). Outputs minified with esbuild, then gzipped at level 9 (Apple M1, Node v26.15.0):

| input | ours | Tailwind 4.3.5 | gate |
|---|---|---|---|
| small (2,611 classes) | 27,970 B | 28,223 B | pass |
| large (13,055 classes) | 121,291 B | 123,017 B | pass |

Per layer on `large` (gzip):

| layer | ours | Tailwind |
|---|---|---|
| utilities | 116,261 B | 117,982 B |
| theme | 2,202 B | 2,204 B |
| base (preflight) | 1,904 B | 1,289 B |
| properties (`@property`, 126 each) | 949 B | 928 B |
| properties fallback | none | 896 B |
| other (`@keyframes`) | 189 B | 189 B |

- **Engine size:** 153,682 B minified, 39,966 B gzip. About 3 KB of that is Tailwind's palette, for the preset.
- **Browser runtime bundle (`@brishstack/css/runtime`):** 146,958 B minified, **38,174 B gzip** (about half of `@tailwindcss/browser`'s 75 KB gzip / 287 KB raw; above our early 16 KB stretch target while shipping the full 171-family vocabulary).

### Build time

Measured against Tailwind 4.3.5 on Apple M1, Node v26.15.0 (3 warm-ups, 15 runs per pass, median and min-max across 5 passes; below 1.0x means faster):

| input | classes | ours | Tailwind (setup+build) | setup-included ratio | cold build-only ratio | incremental (+1) `createEngine()` vs TW warm |
|---|---|---|---|---|---|---|
| small | 2,611 | 11.4 ms | 17.7 ms | 0.61x (0.57–0.70) | 0.69x (0.58–0.81) | 4.2 ms vs 4.2 ms (**0.96x**) |
| large | 13,055 | 61.9 ms | 117.5 ms | 0.53x (0.52–0.55) | 0.55x (0.53–0.56) | 24.4 ms vs 47.3 ms (**0.50x**) |
| unknown-heavy | 18,055 | 213.8 ms | 121.3 ms | 1.76x (1.75–1.79) | 1.79x (1.78–1.84) | 26.7 ms vs 47.9 ms (**0.57x**) |

- **Honest notes:**
  - Cold `unknown-heavy` is slower than Tailwind because `"did you mean"` edit-distance suggestions run for unknown classes; with `createEngine()`'s per-candidate cache, incremental rebuilds drop to `26.7 ms` (`0.57x`).
  - Raw `compile()` incremental rebuilds (without `createEngine()`) are 2.59x on small, 1.30x on large, and 4.46x on unknown-heavy.
  - Tailwind v4's native engine is written in Rust; these timings compare our JavaScript engine against Tailwind's JS package API on one machine. We make no general speed claim.

### Safety & tests

- **Node tests:** 24 / 24 files, **414 / 414 passed**.
- **Coverage:** **98.2% statements / 95.09% branches / 100% functions / 99.81% lines**.
- **Browser tests:** Chromium, Firefox, and WebKit (`runtime.test.ts`, `layers.test.ts`, `selectors.test.ts` — 54 / 54 passed; full 21,042-class `parity.test.ts` passed across all 3 browsers).
- **Fuzzing:** 20,000 seeded hostile candidates in `test/fuzz.test.ts` plus linear-time hostile-input tests in `test/compile.test.ts`.
- **Dependencies:** zero runtime dependencies, zero native binaries.

### Reproduce

```sh
npm ci
npx playwright install chromium firefox webkit
npm test                         # unit, fuzz, order, vocabulary tests
npm run coverage                 # coverage gates
npm run test:browser             # Chromium, Firefox, WebKit suites
npm run build && npm run bench   # writes bench/results.json
npm run size                     # engine size
npm run tokens                   # regenerate src/theme/tokens.d.ts
npm run vocabulary               # Tailwind 4.3.5 coverage report
```

## Authoring & runtime notes

- **`@components` selectors:** `@components` accepts single plain class selectors (e.g. `.card { ... }`) with nested `&:hover`, `&:focus`, `&.is-active`, etc. (flattened automatically for iOS 16.4 Safari). Put element/descendant rules (like `.table th`, `.table td`, or `.a, .b`) in `@base` and media queries at top level. Invalid `@components` rules are reported as warnings on `stderr` by `bscss`.
- **Class-based dark mode in the browser runtime:** By default, `dark:*` follows `@media (prefers-color-scheme: dark)`. Pass `darkMode: 'class'` to switch to the `.dark` class selector:

```js
import { startRuntime } from '@brishstack/css/runtime';
startRuntime({ darkMode: 'class' });
```

- **Preventing FOUC with the no-build runtime:** Because `<script type="module">` is deferred, add a tiny inline `<style>` before your theme script and add `bs-ready` after `startRuntime()` finishes:

```html
<style>html{background:#fff;color-scheme:light}html.dark{background:#0a0a0a;color-scheme:dark}html:not(.bs-ready) body{visibility:hidden}</style>
<script type="module">
  import { startRuntime } from './dist/runtime.js';
  startRuntime({ darkMode: 'class' });
  requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('bs-ready')));
</script>
```

## Project

- [Architecture](ARCHITECTURE.md): how the engine is built, and why
- [Roadmap](ROADMAP.md): where we are, what is next, and what we will not do
- [Versioning and stability](VERSIONING.md): what a version number promises, and the public API
- [Compatibility](COMPATIBILITY.md): how closely we follow Tailwind, browsers, runtimes and build tools, and how each is checked
- [Benchmarks](BENCHMARKS.md): what we claim, what we do not, and how to reproduce it
- [Governance](GOVERNANCE.md): who decides, and how
- [Contributing](CONTRIBUTING.md): setup, scripts, and the rules for a change
- [Security](SECURITY.md): how to report a vulnerability, and what is in scope

## More

- [examples/README.md](examples/README.md): 11 pure HTML multi-page examples (`bscss` CLI and no-build runtime).
- [docs/safety.md](docs/safety.md): threat model, URL allow-list, fuzzing, and limitations.
- [docs/engine.md](docs/engine.md): the pipeline, and how to add a utility.
- [bench/README.md](bench/README.md): benchmark methodology and figures.

MIT licensed.
