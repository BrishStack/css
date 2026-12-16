# @brishstack/css

Tailwind's vocabulary, in one small TypeScript engine with zero dependencies: class names in, layered CSS out.

## Status

Milestone 1 of 6. Not published.

| Works today | Not yet |
|---|---|
| The core utility families: layout, flexbox, spacing, sizing, typography, colour, borders, effects (877 classes) | The full Tailwind vocabulary |
| The core variants: state and structural pseudo-classes, `before`, `after`, `placeholder`, `sm` to `2xl`, `max-*`, `dark` | Arbitrary and bracketed variants (milestone 2) |
| `@theme` overrides, with only the used variables emitted | The build command |
| The programmatic `compile()` | The Vite plugin, the browser runtime, class merging |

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

`test/browser/parity.test.ts` compiles every class in the registry (877), plus its `hover:`, `md:`, `dark:` and `before:` forms (4,385 classes), with our engine and with Tailwind 4.3.5. It loads both sheets in Chromium, Firefox and WebKit and compares computed styles. Each class must declare the same properties and have the same computed effect.

The exception is colour values: our palette is our own, so for colour-valued properties only the property set must match (except `current`, `inherit`, `transparent`, `black` and `white`, which must match exactly). Shadows are compared without their colours. Custom property names differ by design (`--bs-*` against `--tw-*`). The list of other known differences, `test/parity/known.ts`, is empty.

### Size

Both outputs minified with esbuild, then gzipped at level 9. The size gate passes on both.

| input | ours | Tailwind |
|---|---|---|
| small (877 classes) | 9,310 B | 11,519 B |
| large (4,385 classes) | 35,178 B | 37,402 B |

Where the difference comes from, on large (gzip, per layer):

| layer | ours | Tailwind |
|---|---|---|
| utilities | 32,205 B | 32,144 B |
| theme | 1,950 B | 3,558 B |
| base | 784 B | 1,289 B |
| properties fallback | none | 288 B |

- Utilities are at parity.
- The theme difference is the colour values: both emit the same 244 colour variables, ours at 4.77 B each (gzip, as a block) against 11.34 B.
- The base layer is smaller because our preflight is incomplete. It will grow in milestone 2.

### Build time

One cold full build of a fixed list of classes, on one machine (Apple M1, Node 26). Ours divided by Tailwind's, median (min-max across 5 passes). Below 1 means we are faster. "Setup included" is our `compile()` against Tailwind's `compile()` plus `build()`; "cold build only" is our `compile()` against Tailwind's `build()` alone, on a fresh compiler.

| input | classes | setup included | cold build only |
|---|---|---|---|
| small | 877 | 0.33x (0.26-0.35) | 0.44x (0.39-0.51) |
| large | 4,385 | 0.36x (0.33-0.39) | 0.39x (0.38-0.41) |

**Incremental rebuilds are slower than Tailwind today.** We rebuild everything each time and Tailwind reuses its cache: 1.52x (1.31-1.80) on small and 1.05x (1.05-1.27) on large. We make no incremental or watch-mode speed claim.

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
