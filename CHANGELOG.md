# @brishstack/css

## 0.1.2

### Patch Changes

- a020d62: A shorter README, with the guides at https://css.brishstack.com.

## 0.1.1

### Patch Changes

- The path of the `bscss` command is written as npm writes it, which stops a warning while publishing.

## 0.1.0

### Minor Changes

- 415ce72: First release: a zero-dependency utility CSS engine covering 100% of Tailwind 4.3.5's vocabulary (23,286 / 23,286 classes across 171 families, with the Tailwind colour preset) and all 88 variants, with flat iOS 16.4-compatible output. Has its own palette of 15 colours and 5 greys. Includes unified block directives (`@theme` with scoped `@theme dark`, `@base`, `@components`, `@utilities`, `@variants`), 50+ built-in components, `bx()` / `variants()` (`@brishstack/css/merge`), typed tokens (`@brishstack/css/tokens`), the `bscss` CLI (with config warnings on `stderr`), Vite plugin (`@brishstack/css/vite`), safe browser runtime (`@brishstack/css/runtime` with `darkMode: 'class' | 'media'` and URL allow-list), and editor/Prettier tooling, also for a project's own stylesheet (`createTooling`).
