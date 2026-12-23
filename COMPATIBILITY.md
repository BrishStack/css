# Compatibility

What `@brishstack/css` is built for, how closely it follows Tailwind, and what is checked.

"Supported" below means we run it in CI and fix bugs in it. "Expected to work" means it should, but nothing checks it.

## Tailwind CSS

**Target: Tailwind CSS 4.3.5.** Other Tailwind versions are not claimed.

### What matches

- **Class names.** All 171 utility families and 23,286 classes in them, and all 88 variants. `npm run vocabulary` compares our registry with Tailwind's own class list and reports 23,286 of 23,286.
- **Computed styles.** A parity suite loads our CSS and Tailwind's CSS for each class in Chromium, Firefox and WebKit, applies the class to an element, and compares the browser's computed styles. It covers the base form of each class and the `md:`, `before:` forms (the `hover:` and `dark:` forms cannot be triggered in a test page, so a separate test checks their selectors and conditions). The result is zero mismatches other than those listed below.
- **Cascade order.** Rules are sorted the way Tailwind sorts them, and a test pins the order.

### What differs, on purpose

- **The default palette is our own**, with its own names: `chili`, `clay`, `mango`, `turmeric`, `moss`, `leaf`, `jade`, `lagoon`, `river`, `cobalt`, `dusk`, `iris`, `plum`, `orchid`, `lotus`, and the greys `ash`, `steel`, `heather`, `sage`, `sand`, each from `50` to `950` (OKLCH). Tailwind's colour names (`bg-red-500`) are not in the default theme. To use them, with Tailwind's exact values, add the preset next to the main import: `@import "@brishstack/css/presets/tailwind-colors.css";`. Both sets then work together. Without it, `bg-red-500` gives a warning that names the preset. `black`, `white`, `current`, `inherit` and `transparent` always work.
- **Configuration is written in CSS.** `@theme`, `@base`, `@components`, `@utilities`, `@variants`, `@prefix` and `@source` are supported. These are **not**, and will not carry over:
  - `tailwind.config.js` and `@config`
  - the plugin API and `@plugin`
  - `@apply`
  - the `theme()` function
- **Safe by default.** Arbitrary values and variants are validated, and a class that fails validation produces no CSS and a warning. A candidate that would let a class name break out of its rule is rejected. Tailwind accepts some inputs that this engine refuses; see [docs/safety.md](docs/safety.md).
- **Component classes** (`.btn`, `.card` and about fifty more) are ours. They live in the `bs.components` layer, below utilities, so a utility overrides them.
- **No CSS nesting in the output.** Rules are written flat, so the output works on iOS 16.4.

### Known differences in the parity suite

Each is a class where Tailwind and we both write the declaration, but a browser ignores it, so it has no effect in either system. They are listed with their reasons in [`test/parity/known.ts`](test/parity/known.ts):

- `justify-baseline` (no browser accepts `justify-content: baseline`), and `place-content-baseline` in WebKit.
- `text-pretty` in Firefox, and `mix-blend-plus-darker` in Chromium and Firefox.
- `break-before-*` / `break-after-*` values that browsers do not accept (`all`, `avoid-page`, and in Firefox `column`).
- `scrollbar-*` in Firefox's headless mode (it does not report the change), and `forced-color-adjust-*` in WebKit.
- `mask-*` with SVG box values on HTML elements in WebKit.
- `antialiased` and `subpixel-antialiased` in Firefox on Linux, which has no font smoothing.

## Browsers

Supported: the last two versions of Chrome, Edge, Firefox and Safari, and Safari on iOS 16 and later. The generated CSS uses `@layer` and `@property` and writes rules flat, so that it works from **iOS 16.4**. Individual utilities for newer CSS features (such as `text-wrap: pretty` or `field-sizing`) work only in browsers that implement them, as with Tailwind.

| Environment | How it is checked |
| --- | --- |
| Chrome, Chromium-based browsers (including Edge) | Chromium in CI (Playwright) |
| Firefox | Firefox in CI (Playwright) |
| Safari (macOS, iOS) | WebKit in CI (Playwright, on Linux) |

Edge is not run itself (it uses Chromium). Safari on iOS is not run on a device or simulator, so a problem that appears only on an iPhone would not be caught by CI first.

The browser runtime (`@brishstack/css/runtime`) additionally needs constructed stylesheets (`adoptedStyleSheets`), which Safari has had since 16.4, and `MutationObserver`.

## Node.js and TypeScript

- **Node.js 22 and later.** The package declares `"node": ">=22"`, and CI runs 22, 24 and 26. This matters for the `bscss` command and the Vite plugin, not for the CSS they produce.
- **TypeScript 5 and 7.** CI type-checks the package and its tests with the newest release of each. Types are emitted by `tsc`.
- **ES modules only.** No CommonJS build. From CommonJS, use dynamic `import()`.
- **No runtime dependencies**, and no native binaries.

## Build tools

| Tool | Support |
| --- | --- |
| `bscss` command | Supported; covered by tests and by the packed-package check |
| Vite | The plugin (`@brishstack/css/vite`) is covered by unit tests, not by a build of a real project in CI. Its default dev port is 2747, and a port you set is kept |
| No build step | The runtime (`@brishstack/css/runtime`) compiles in the browser; see the [safety notes](docs/safety.md) for untrusted markup |
| Other bundlers (webpack, Rollup, esbuild, Parcel) | Expected to work through the `bscss` command; there is no dedicated plugin |
| PostCSS | There is no PostCSS plugin |

## Editors

`@brishstack/css/tooling` and `@brishstack/css/prettier` provide class sorting, completions, hover and diagnostics, and a Prettier plugin. There is no VS Code extension published yet.

## Used with Tailwind or Bootstrap on the same page

- **Tailwind:** set a prefix (`@prefix "bs";`, or `@import "@brishstack/css" prefix(bs);`, gives `bs:flex`) so that class names do not collide.
- **Bootstrap 5:** no `--bs-*` variable or `data-bs-*` attribute defined by this package reuses a name Bootstrap 5 defines; a test enforces it against Bootstrap's published list.
- Unlayered page CSS (an application's own `.btn`, or Bootstrap's) overrides our layers by design.

## Reporting a compatibility problem

Open an issue with the browser and version, Node.js, bundler, the class or classes involved, and a minimal reproduction. A class that behaves differently from Tailwind 4.3.5 in a supported browser is a bug unless it is listed above.
