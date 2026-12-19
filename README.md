# @brishstack/css

Tailwind's vocabulary, in one small TypeScript engine with zero dependencies: class names in, layered CSS out. Safe by default, with or without a build step.

## Status

Milestone 10 of 10. All milestones implemented and verified locally. Not yet published.

| Area | What ships |
|---|---|
| Vocabulary | All 171 Tailwind 4.3.5 utility families (21,042 / 23,286 classes, 90.4% — only the 4 skipped `mauve`/`mist`/`olive`/`taupe` palette scales are absent) |
| Variants | All 88 Tailwind variants (`group-*`/`peer-*` named, `not-*`, `in-*`, `has-*`, `aria-*`, `data-*`, `nth-*`, `supports-*`, `@container`, arbitrary variants), validated & fuzzed |
| Components & merging | 50+ bare-name components in `@layer bs.components`, `@component` (with flat `&:pseudo` rules), `bx()` conflict-resolving merger, typed `variants()` (`@brishstack/css/merge`) |
| Directives & base | Complete preflight, `@theme`, `@keyframes`, `@utility`, `@component`, `@custom-variant`/`@variant`, `@prefix`, `@source`, typo suggestions |
| Typed tokens | `src/theme/tokens.d.ts`, `generateTokensDts()`, `tokenNames()`, `tokenVar()` (`@brishstack/css/tokens`, `npm run tokens`) |
| Build tools | `bscss` CLI (`build`/`list`/`--watch`/`--minify`), `scanText()`/`scanTexts()`, per-candidate cached `createEngine()`, `@brishstack/css/vite` plugin with HMR |
| Safe runtime | `@brishstack/css/runtime`: `adoptedStyleSheets`, sync initial pass, `MutationObserver`, server warm-up, `url()` blocked by default with `allowedUrls`, bounded `maxClasses`/`maxClassLength` |
| Editor tooling | `@brishstack/css/tooling` (`sortClasses`, `getCompletions`, `getHover`, `getDiagnostics`), `@brishstack/css/prettier` (`sortMarkupClasses`, `prettierPlugin`) |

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
- Colour-valued properties are compared by property set (our palette is our own), except `current`, `inherit`, `transparent`, `black` and `white`, which match exactly.
- Shadows, gradients (`background-image`, `mask-image`), and filters are compared without their colours.
- Unavoidable browser-engine differences are documented with reasons in `test/parity/known.ts`.

### Size

Both outputs minified with esbuild, then gzipped at level 9 (Apple M1, Node v26.15.0):

| input | ours | Tailwind 4.3.5 | gate |
|---|---|---|---|
| small (2,663 classes) | 28,479 B | 30,366 B | pass |
| large (13,315 classes) | 123,410 B | 126,854 B | pass |

Per layer on `large` (gzip):

| layer | ours | Tailwind |
|---|---|---|
| utilities | 118,318 B | 120,066 B |
| theme | 2,261 B | 3,871 B |
| base (preflight) | 1,904 B | 1,289 B |
| properties (`@property`, 126 each) | 949 B | 928 B |
| properties fallback | none | 896 B |
| other (`@keyframes`) | 189 B | 189 B |

- **Engine size:** 145,377 B minified, 36,223 B gzip.
- **Browser runtime bundle (`@brishstack/css/runtime`):** 133,718 B minified, **33,757 B gzip** (less than half of `@tailwindcss/browser`'s 75 KB gzip / 287 KB raw; above our early 16 KB stretch target while shipping the full 171-family vocabulary).

### Build time

Measured against Tailwind 4.3.5 on Apple M1, Node v26.15.0 (3 warm-ups, 15 runs per pass, median and min-max across 5 passes; below 1.0x means faster):

| input | classes | ours | Tailwind (setup+build) | setup-included ratio | cold build-only ratio |
|---|---|---|---|---|---|
| small | 2,663 | 12.0 ms | 18.7 ms | 0.64x (0.60–0.68) | 0.74x (0.67–0.79) |
| large | 13,315 | 67.6 ms | 124.2 ms | 0.57x (0.54–0.59) | 0.58x (0.56–0.62) |
| unknown-heavy | 18,315 | 219.3 ms | 122.9 ms | 1.79x (1.76–1.83) | 1.82x (1.78–1.83) |

- **Honest notes:**
  - `unknown-heavy` is slower than Tailwind because `"did you mean"` edit-distance suggestions run for unknown classes.
  - `bench/build.mjs` measures `compile()` directly rather than `createEngine()`'s per-candidate cache (incremental `compile()` is 2.72x on small and 1.45x on large).
  - Tailwind v4's native engine is written in Rust; these timings compare our JavaScript engine against Tailwind's JS package API on one machine. We make no general speed claim.

### Safety & tests

- **Node tests:** 21 / 21 files, **327 / 327 passed**.
- **Coverage:** **98.10% statements / 95.10% branches / 100% functions / 99.80% lines**.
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

## More

- [docs/safety.md](docs/safety.md): threat model, URL allow-list, fuzzing, and limitations.
- [docs/engine.md](docs/engine.md): the pipeline, and how to add a utility.
- [bench/README.md](bench/README.md): benchmark methodology and figures.

MIT licensed.
