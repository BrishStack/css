# @brishstack/css

Tailwind's vocabulary, in one small TypeScript engine with zero dependencies: class names in, layered CSS out.

## Status

Milestone 9 of 10. Not published.

| Works today | Not yet |
|---|---|
| All 171 Tailwind 4.3.5 utility families: layout, flexbox, grid, spacing, sizing, typography, colour, backgrounds & gradients, borders & logical edges, effects & shadows, transforms, transitions, animations, filters, backdrop filters, blend modes, masks, scrollbars, interactivity, and rare utilities (21,042 / 23,286 classes, 90.4% — only the 4 skipped `mauve`/`mist`/`olive`/`taupe` palette scales are absent) | Launch readiness, benchmarks & public safety report (milestone 10) |
| All 88 Tailwind variants, including `group-*`/`peer-*` (named), `not-*`, `in-*`, `has-*`, `aria-*`, `data-*`, `nth-*`, `supports-*`, `@container` queries, arbitrary variants, and validation/fuzzing | |
| Built-in component classes (50+ classes in `bs.components`), `@component` with nested `&:pseudo` flattening, `bx()` class merging, and typed `variants()` (exported from `@brishstack/css` and `@brishstack/css/merge`) | |
| Build tools: `bscss` CLI (`build`/`list`/`--watch`/`--minify`), `scanText()`/`scanTexts()`, `@source`, per-candidate cached `createEngine()`, and `@brishstack/css/vite` plugin with HMR | |
| Safe browser runtime (`@brishstack/css/runtime`): `adoptedStyleSheets`, synchronous initial pass, `MutationObserver`, server warm-up (`initialClasses`), `url()` blocked by default with `allowedUrls`, bounded `maxClasses`/`maxClassLength` (33.8 KB gzip vs Tailwind browser's 75 KB gzip) | |
| Editor tooling (`@brishstack/css/tooling`, `@brishstack/css/prettier`): `sortClasses()`, `sortMarkupClasses()`, `getCompletions()`, `getHover()`, and `getDiagnostics()` with suggestions | |
| Typed theme tokens (`src/theme/tokens.d.ts`, `generateTokensDts()`, `tokenNames()`, `tokenVar()`), complete preflight, `@theme` overrides, `@keyframes`, `@utility`, `@custom-variant`/`@variant`, `@prefix`, and "did you mean" warnings | |

## Quick example

```ts
import { compile } from '@brishstack/css';

const { css, classes, warnings } = compile('@import "@brishstack/css";\n@theme { --color-brand: #0a6; }', {
  candidates: ['flex', 'p-4', 'hover:bg-brand', 'md:text-lg'],
});
```

`css` is the stylesheet, `classes` the candidates that produced a rule, `warnings` anything the engine skipped. With `minify: true` the output is minified. The `@theme` block is read, and the `@import` is replaced by the layers:

```css
@layer bs.base, bs.theme, bs.components, bs.utilities;
@layer bs.base { /* preflight */ }
@layer bs.theme {
  :root, :host {
    --spacing: 0.25rem;
    --text-lg: 1.125rem;
    --color-brand: #0a6;
    /* the variables the classes use, plus the default font variables */
  }
}
@layer bs.utilities {
  .flex { display: flex; }
  .p-4 { padding: calc(var(--spacing) * 4); }
  @media (hover: hover) { .hover\:bg-brand:hover { background-color: var(--color-brand); } }
  @media (width >= 48rem) { .md\:text-lg { font-size: var(--text-lg); /* ... */ } }
}
```

## The evidence

### Parity

`test/browser/parity.test.ts` compiles every Tailwind 4.3.5 class in the enabled families (14,669 base classes), plus its `hover:`, `md:`, `dark:` and `before:` forms (72,691 classes), with our engine and with Tailwind 4.3.5. It loads both sheets in Chromium, Firefox and WebKit and compares computed styles. Each class must declare the same properties and have the same computed effect.

The exception is colour values: our palette is our own, so for colour-valued properties only the property set must match (except `current`, `inherit`, `transparent`, `black` and `white`, which must match exactly). Shadows, gradients and filters are compared without their colours. Custom property names differ by design (`--bs-*` against `--tw-*`). Unavoidable engine/browser differences are listed with reasons in `test/parity/known.ts`.

### Size

Both outputs minified with esbuild, then gzipped at level 9. The size gate passes on both.

| input | ours | Tailwind |
|---|---|---|
| small (2,421 classes) | 24,739 B | 27,177 B |
| large (12,105 classes) | 109,100 B | 113,007 B |

Where the difference comes from, on large (gzip, per layer):

| layer | ours | Tailwind |
|---|---|---|
| utilities | 105,072 B | 106,753 B |
| theme | 2,261 B | 3,871 B |
| base | 1,120 B | 1,289 B |
| properties | 632 B | 614 B |
| properties fallback | none | 617 B |
| other (`@keyframes`) | 189 B | 189 B |

- Utilities, `@property` rules (77 each) and `@keyframes` are at parity.
- The theme difference is the colour values: 244 colour variables each, ours at 4.77 B each (gzip, as a block) against 11.34 B.
- The base layer is smaller because our preflight is incomplete. It will grow in milestone 3.

### Build time

One cold full build of a fixed list of classes, on one machine (Apple M1, Node 26). Ours divided by Tailwind's, median (min-max across 5 passes). Below 1 means we are faster. "Setup included" is our `compile()` against Tailwind's `compile()` plus `build()`; "cold build only" is our `compile()` against Tailwind's `build()` alone, on a fresh compiler.

| input | classes | setup included | cold build only |
|---|---|---|---|
| small | 2,421 | 0.61x (0.56-0.64) | 0.69x (0.64-0.75) |
| large | 12,105 | 0.54x (0.52-0.56) | 0.53x (0.52-0.58) |

**Incremental rebuilds are slower than Tailwind today.** We rebuild everything each time and Tailwind reuses its cache: 2.80x (2.60-2.98) on small and 1.34x (1.32-1.38) on large. We make no incremental or watch-mode speed claim.

### A note on speed

Tailwind v4's build engine is written in Rust. The timings above compare our `compile()` with the Tailwind package's JavaScript `compile` and `build` on these inputs, on one machine. We make no general speed claim.

### Reproduce

```sh
npm ci
npx playwright install chromium firefox webkit
npm test                # unit tests
npm run test:browser    # the parity suite
npm run build && npm run bench   # writes bench/results.json
npm run size            # the engine's own size
```

## More

- [docs/engine.md](docs/engine.md): the pipeline, and how to add a utility.
- [bench/README.md](bench/README.md): the benchmark method and every figure.

MIT licensed.
